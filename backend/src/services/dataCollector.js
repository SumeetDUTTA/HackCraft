const axios = require('axios');
const { isRelevantCandidate, upsertRawPost, scoreCandidate, normalizeText } = require('./rawPostIngestion');

const POLL_INTERVAL_MS = Number(process.env.COLLECTOR_INTERVAL_MS || 5 * 60 * 1000);
const BATCH_LIMIT = Number(process.env.COLLECTOR_BATCH_LIMIT || 25);

const sourceCursors = {
    twitter: null,
    news: null,
};

let collectorRunning = false;

const TWITTER_SEARCH_TERMS = [
    'waterlogging',
    'pothole',
    'garbage',
    'streetlight',
    'drainage',
    'power cut',
];

const NEWS_SEARCH_TERMS = [
    '"waterlogging"',
    '"pothole"',
    '"garbage pile"',
    '"street light"',
    '"drainage issue"',
    '"power cut"',
    '"municipal corporation"',
    '"civic issue"',
    '"public complaint"',
];

const TWITTER_BEARER_TOKEN = process.env.TWITTER_BEARER_TOKEN;
const NEWS_API_KEY = process.env.NEWS_API_KEY;

const CITY_ALIASES = [
    { match: ['new delhi', 'delhi'], label: 'Delhi', district: 'Delhi', state: 'Delhi' },
    { match: ['navi mumbai'], label: 'Navi Mumbai', district: 'Mumbai', state: 'Maharashtra' },
    { match: ['mumbai suburban', 'mumbai city', 'mumbai'], label: 'Mumbai', district: 'Mumbai', state: 'Maharashtra' },
    { match: ['greater noida'], label: 'Greater Noida', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh' },
    { match: ['gautam buddha nagar', 'noida'], label: 'Noida', district: 'Gautam Buddha Nagar', state: 'Uttar Pradesh' },
    { match: ['ghaziabad'], label: 'Ghaziabad', district: 'Ghaziabad', state: 'Uttar Pradesh' },
    { match: ['bengaluru', 'bangalore'], label: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
    { match: ['chennai'], label: 'Chennai', district: 'Chennai', state: 'Tamil Nadu' },
    { match: ['kolkata'], label: 'Kolkata', district: 'Kolkata', state: 'West Bengal' },
    { match: ['pune'], label: 'Pune', district: 'Pune', state: 'Maharashtra' },
    { match: ['hyderabad'], label: 'Hyderabad', district: 'Hyderabad', state: 'Telangana' },
    { match: ['ahmedabad'], label: 'Ahmedabad', district: 'Ahmedabad', state: 'Gujarat' },
    { match: ['lucknow'], label: 'Lucknow', district: 'Lucknow', state: 'Uttar Pradesh' },
    { match: ['ranchi'], label: 'Ranchi', district: 'Ranchi', state: 'Jharkhand' },
    { match: ['hubballi', 'dharwad'], label: 'Hubballi-Dharwad', district: 'Dharwad', state: 'Karnataka' },
];

const NEWS_RELEVANT_DOMAINS = [
    'indianexpress.com',
    'timesofindia.indiatimes.com',
    'thehindu.com',
    'hindustantimes.com',
    'deccanherald.com',
    'newindianexpress.com',
];

const NEWS_CONTEXT_TERMS = [
    'water supply',
    'pipeline',
    'drainage',
    'sewage',
    'overflow',
    'outage',
    'street light',
    'power cut',
    'waterlogging',
    'pothole',
    'garbage',
    'municipal',
    'civic',
    'residents',
    'repair work',
    'treatment plant',
    'sanitation',
    'flooding',
    'traffic snarls',
];

const NEWS_EXCLUDE_TERMS = [
    'wellness awards',
    'stocks',
    'export order',
    'election',
    'political pulse',
    'budget highlights',
    'human chain protest',
    'save 440 trees',
    'high-stakes',
    'in power',
    'airport',
];

const buildSourceUrl = (source, sourcePostId) => {
    if (!sourcePostId) return undefined;
    if (source === 'twitter') return `https://x.com/i/web/status/${sourcePostId}`;
    return undefined;
};

const extractLocationDetails = (...values) => {
    const haystack = normalizeText(values.filter(Boolean).join(' '));
    const found = CITY_ALIASES.find((entry) => entry.match.some((keyword) => haystack.includes(keyword)));

    if (!found) {
        return {
            location: 'Unknown',
            district: undefined,
            state: undefined,
        };
    }

    return {
        location: found.label,
        district: found.district,
        state: found.state,
    };
};

const isRelevantNewsArticle = (article) => {
    const sourceUrl = article.url || '';
    const hostAllowed = NEWS_RELEVANT_DOMAINS.some((domain) => sourceUrl.includes(domain));
    if (!hostAllowed) return false;

    const combinedText = [article.title, article.description, article.content].filter(Boolean).join(' | ');
    const locationMeta = extractLocationDetails(combinedText, sourceUrl);
    const normalized = normalizeText(combinedText);
    const { relevanceScore, matchedKeywords } = scoreCandidate({
        text: combinedText,
        location: locationMeta.location,
        imageUrl: article.urlToImage,
    });

    const hasContext = NEWS_CONTEXT_TERMS.some((term) => normalized.includes(term));
    const hasExcludedTerm = NEWS_EXCLUDE_TERMS.some((term) => normalized.includes(term));
    const strongKeyword = matchedKeywords.some((keyword) => ['waterlogging', 'pipeline', 'drainage', 'pothole', 'garbage', 'street light', 'streetlight', 'power cut'].includes(keyword));

    if (hasExcludedTerm) return false;
    if (!hasContext) return false;
    if (!strongKeyword) return false;

    return relevanceScore >= 5;
};

const takeNewBatch = (items, source) => {
    const cursor = sourceCursors[source];
    const startIndex = cursor ? items.findIndex((item) => item.sourcePostId === cursor) + 1 : 0;
    const nextItems = items.slice(Math.max(startIndex, 0), Math.max(startIndex, 0) + BATCH_LIMIT);

    if (nextItems.length > 0) {
        sourceCursors[source] = nextItems[nextItems.length - 1].sourcePostId;
    }

    return nextItems;
};

const fetchTwitterData = async () => {
    console.log(`[Collector] Searching Twitter/X using focused complaint terms: ${TWITTER_SEARCH_TERMS.join(', ')}`);

    if (!TWITTER_BEARER_TOKEN) {
        console.warn('[Collector] Twitter/X disabled: TWITTER_BEARER_TOKEN is not configured.');
        if (process.env.TWITTER_CONSUMER_KEY || process.env.TWITTER_CONSUMER_SECRET) {
            console.warn('[Collector] Found TWITTER_CONSUMER_KEY/SECRET, but this collector uses Twitter/X bearer-token search.');
        }
        return [];
    }

    const query = `(${TWITTER_SEARCH_TERMS.map((term) => `"${term}"`).join(' OR ')}) (India OR Mumbai OR Delhi OR Bangalore OR Chennai OR Noida OR Ghaziabad) -is:retweet`;

    try {
        const response = await axios.get('https://api.twitter.com/2/tweets/search/recent', {
            headers: {
                Authorization: `Bearer ${TWITTER_BEARER_TOKEN}`,
            },
            params: {
                query,
                max_results: Math.min(BATCH_LIMIT, 25),
                'tweet.fields': 'created_at,text,geo,attachments',
                expansions: 'attachments.media_keys',
                'media.fields': 'url,preview_image_url',
            },
            timeout: 20000,
        });

        const tweets = response.data?.data || [];
        const mediaByKey = new Map(
            (response.data?.includes?.media || []).map((media) => [media.media_key, media])
        );

        console.log(`[Collector] Twitter/X API status=${response.status} fetched=${tweets.length}`);
        if (tweets[0]) {
            console.log(`[Collector] Twitter/X sample id=${tweets[0].id} text="${tweets[0].text.slice(0, 120)}"`);
        }

        const normalized = tweets.map((tweet) => {
            const firstMediaKey = tweet.attachments?.media_keys?.[0];
            const media = firstMediaKey ? mediaByKey.get(firstMediaKey) : null;
            return {
                sourcePostId: tweet.id,
                text: tweet.text,
                ...extractLocationDetails(tweet.text),
                imageUrl: media?.url || media?.preview_image_url,
                sourceUrl: buildSourceUrl('twitter', tweet.id),
            };
        });

        return takeNewBatch(normalized, 'twitter');
    } catch (err) {
        const status = err.response?.status;
        const details = err.response?.data ? JSON.stringify(err.response.data).slice(0, 400) : err.message;
        console.error(`[Collector] Twitter/X request failed${status ? ` status=${status}` : ''}: ${details}`);
        return [];
    }
};

const fetchNewsData = async () => {
    console.log('[Collector] Fetching targeted local news headlines for civic disruptions...');

    if (!NEWS_API_KEY) {
        console.warn('[Collector] News disabled: NEWS_API_KEY is not configured.');
        return [];
    }

    try {
        const response = await axios.get('https://newsapi.org/v2/everything', {
            params: {
                apiKey: NEWS_API_KEY,
                q: `(${NEWS_SEARCH_TERMS.join(' OR ')}) AND (India OR Mumbai OR Delhi OR Noida OR Ghaziabad OR Bengaluru OR Chennai)`,
                language: 'en',
                sortBy: 'publishedAt',
                pageSize: Math.min(BATCH_LIMIT, 25),
                searchIn: 'title,description,content',
            },
            timeout: 20000,
        });

        const articles = response.data?.articles || [];
        console.log(`[Collector] News API status=${response.status} fetched=${articles.length}`);
        if (articles[0]) {
            console.log(`[Collector] News sample title="${(articles[0].title || '').slice(0, 120)}" source=${articles[0].source?.name || 'unknown'}`);
        }

        const filteredArticles = articles.filter(isRelevantNewsArticle);
        console.log(`[Collector] News filtered useful=${filteredArticles.length} discarded=${articles.length - filteredArticles.length}`);

        const normalized = filteredArticles.map((article) => ({
            ...extractLocationDetails(article.title, article.description, article.content, article.url),
            sourcePostId: article.url,
            text: [article.title, article.description, article.content].filter(Boolean).join(' | '),
            imageUrl: article.urlToImage,
            sourceUrl: article.url,
            category: 'news',
        }));

        return takeNewBatch(normalized, 'news');
    } catch (err) {
        const status = err.response?.status;
        const details = err.response?.data ? JSON.stringify(err.response.data).slice(0, 400) : err.message;
        console.error(`[Collector] News request failed${status ? ` status=${status}` : ''}: ${details}`);
        return [];
    }
};

const ingestCandidates = async (source, candidates) => {
    let inserted = 0;
    let skipped = 0;

    for (const candidate of candidates) {
        const payload = {
            source,
            sourcePostId: candidate.sourcePostId,
            sourceUrl: candidate.sourceUrl || buildSourceUrl(source, candidate.sourcePostId),
            text: candidate.text,
            location: candidate.location || 'Unknown',
            imageUrl: candidate.imageUrl,
            category: candidate.category || 'other',
            state: candidate.state,
            district: candidate.district,
            pincode: candidate.pincode,
            locality: candidate.locality,
            fetchedAt: new Date(),
        };

        if (!isRelevantCandidate(payload)) {
            skipped += 1;
            continue;
        }

        const { isNew, relevanceScore, matchedKeywords } = await upsertRawPost(payload);
        if (isNew) {
            inserted += 1;
            console.log(`[Collector] Queued ${source} post ${candidate.sourcePostId} | score=${relevanceScore} | keywords=${matchedKeywords.join(', ')}`);
        }
    }

    console.log(`[Collector] ${source}: inserted ${inserted}, skipped ${skipped}`);
};

const collectAllSources = async () => {
    if (collectorRunning) {
        console.log('[Collector] Previous batch still running, skipping overlapping cycle.');
        return;
    }

    collectorRunning = true;

    try {
        const [tweets, news] = await Promise.all([
            fetchTwitterData(),
            fetchNewsData(),
        ]);

        await ingestCandidates('twitter', tweets);
        await ingestCandidates('news', news);
    } catch (err) {
        console.error('[Collector] Batch failed:', err.message);
    } finally {
        collectorRunning = false;
    }
};

const startCollectors = () => {
    collectAllSources();
    setInterval(collectAllSources, POLL_INTERVAL_MS);
};

module.exports = { startCollectors, collectAllSources };

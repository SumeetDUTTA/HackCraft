
import locationData from '../data/india-locations.json';

/**
 * Checks if a given district belongs to a specific state.
 * @param district Name of the district
 * @param state Name of the state
 * @returns boolean
 */
export const isDistrictInState = (district: string | null, state: string | null): boolean => {
    if (!state) return true;
    if (!district) return false;

    const stateObj = locationData.states.find(
        (s) => s.state.toLowerCase() === state.toLowerCase()
    );

    if (!stateObj) return false;

    // Direct match or check if district exists in the state's list
    return (
        district.toLowerCase() === state.toLowerCase() ||
        stateObj.districts.some((d) => d.toLowerCase() === district.toLowerCase()) ||
        district.toLowerCase().includes(state.toLowerCase())
    );
};

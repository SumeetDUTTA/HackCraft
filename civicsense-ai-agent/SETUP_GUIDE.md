# 📝 Setup Guide - CivicSense AI Agent

Complete step-by-step guide to set up and run the AI Agent on Windows.

## Prerequisites

Before starting, ensure you have:

- **Python 3.9+** installed on your system
  - Download from: <https://www.python.org/downloads/>
  - ✅ Check: Open PowerShell and run `python --version`
  
- **Git** (optional, for CLIP installation)
  - Download from: <https://git-scm.com/download/win>

- **At least 4GB free disk space** (8GB+ recommended)

---

## Step 1: Create Project Directory

Open **PowerShell** and navigate to your workspace:

```powershell
# Navigate to HackCraft folder
cd e:\HackCraft

# Verify you're in the right place
Get-Location
```

The `civicsense-ai-agent` folder should already exist here.

---

## Step 2: Create Virtual Environment

Virtual environment isolates project dependencies:

```powershell
# Navigate to project
cd civicsense-ai-agent

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\Activate.ps1

# You should see (venv) at the start of your command prompt
```

**Note**: If activation fails, you may need to adjust PowerShell execution policy:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

---

## Step 3: Install Dependencies

With virtual environment activated, install required packages:

```powershell
# Sync dependencies using uv
uv sync

# This will take 5-10 minutes depending on internet speed
```

**Note**: This project uses `uv` for fast, reliable dependency management via `pyproject.toml`.

If `uv` is not installed:

```powershell
pip install uv
```

```

---

## Step 4: Download spaCy Language Model

```powershell
python -m spacy download en_core_web_sm
```

This downloads the English language model (~50MB).

---

## Step 5: Configure Environment Variables

Copy and edit the `.env` file:

```powershell
# Copy .env template
Copy-Item .env -Destination .env.local

# Open in VS Code
code .env.local
```

Update values in `.env.local` if needed:

```env
# For CPU-only (default)
DEVICE=cpu

# For GPU (if you have NVIDIA GPU with CUDA)
DEVICE=cuda

# Add your API keys here (optional for basic testing)
GOOGLE_MAPS_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
```

---

## Step 6: Verify Installation

Test if everything is set up correctly:

```powershell
# Run installation test
python test_installation.py
```

You should see output like:

```
INFO: ✓ PyTorch
INFO: ✓ Transformers
INFO: ✓ spaCy
INFO: ✓ OpenCV
...
INFO: ✓ All tests passed! Agent is ready to use.
```

---

## Step 7: Run the Agent

### Option A: Run Example Tests

```powershell
# This runs the built-in examples
python main.py
```

Output will show:

```
INFO: Processing new complaint...
INFO: Text: Severe water flooding near Delhi Gate...
INFO: [1/5] Running NLP Pipeline...
  • Sentiment: negative
  • Topic: water
...
INFO: ✓ Processing complete!
```

### Option B: Interactive Mode

Create a test script `my_test.py`:

```powershell
# Create new file
"" | Out-File -FilePath my_test.py

# Open in editor
code my_test.py
```

Paste this code:

```python
from main import CivicSenseAIAgent
import json

# Initialize agent
print("Initializing agent...")
agent = CivicSenseAIAgent(device="cpu")

# Process test complaints
complaints = [
    {
        "text": "Water flooding in residential area causing health hazards",
        "user_location": "New Delhi",
        "source": "twitter"
    },
    {
        "text": "Garbage dump site near school",
        "user_location": "Mumbai",
        "source": "user"
    }
]

print("\nProcessing complaints...")
for complaint in complaints:
    result = agent.process_complaint(complaint)
    print("\n" + "="*60)
    print(json.dumps(result, indent=2))

# Export results
agent.export_results("my_results.json")
print("\n✓ Results saved to my_results.json")
```

Run it:

```powershell
python my_test.py
```

---

## Troubleshooting

### Issue 1: "Python not found"

```powershell
# Add Python to PATH
$pythonPath = "C:\Users\YourUsername\AppData\Local\Programs\Python\Python311"
$env:Path += ";$pythonPath"

# Verify
python --version
```

### Issue 2: Virtual Environment Activation Fails

```powershell
# Try direct script location
& ".\venv\Scripts\Activate.ps1"

# Or use alternative method
.\venv\Scripts\activate
```

### Issue 3: "Module not found" errors

```powershell
# Make sure you're in the project directory
Get-Location  # Should show: e:\HackCraft\civicsense-ai-agent

# Make sure venv is activated
# (venv) should appear at prompt start

# Reinstall packages
pip install -r requirements.txt --force-reinstall
```

### Issue 4: "CUDA out of memory" error

The agent is trying to use GPU. Switch to CPU:

```python
agent = CivicSenseAIAgent(device="cpu")
```

### Issue 5: Slow first run

First run downloads transformer models (~2GB). This is normal and only happens once.

### Issue 6: Geocoding timeout

The geolocation service is slow. This is normal for batch processing. Results are cached.

---

## Running with Different Configurations

### CPU-Only (Recommended for Testing)

```powershell
# Set in .env.local
DEVICE=cpu
```

### With GPU (Much Faster)

Requires NVIDIA GPU with CUDA support:

```powershell
# Set in .env.local
DEVICE=cuda

# Verify CUDA is working
python -c "import torch; print(torch.cuda.is_available())"
```

### Disable Verbose Logging

```python
import logging
logging.getLogger().setLevel(logging.WARNING)

agent = CivicSenseAIAgent()
```

---

## File Structure After Setup

```
e:\HackCraft\civicsense-ai-agent\
├── venv\                          # Virtual environment (created)
├── config.py                      # Configuration
├── nlp_pipeline.py               # NLP module
├── cv_pipeline.py                # Computer Vision module
├── geo_engine.py                 # Location extraction
├── verification_engine.py        # Verification logic
├── llm_service.py                # LLM/Groq integration
├── main.py                       # Main agent
├── test_installation.py          # Test script
├── requirements.txt              # Dependencies
├── .env                          # Template
├── .env.local                    # Your settings (create)
├── README.md                     # Project info
├── SETUP_GUIDE.md               # This file
└── my_results.json              # Output (created after run)
```

---

## Next Steps

1. ✅ Run `test_installation.py` to verify everything works
2. ✅ Run `main.py` to see example processing
3. ✅ Modify and run your own test script
4. ✅ Integrate with your backend/database
5. ✅ Process real complaints

---

## Common Commands Reference

```powershell
# Activate virtual environment
venv\Scripts\Activate.ps1

# Deactivate virtual environment
deactivate

# Install a specific package
pip install package_name

# Update a package
pip install --upgrade package_name

# List installed packages
pip list

# Run tests
python test_installation.py

# Run main script
python main.py

# Check Python version
python --version

# Check if GPU available
python -c "import torch; print('GPU:', torch.cuda.is_available())"
```

---

## Performance Tips

| Configuration | Speed | Memory | Use Case |
|---|---|---|---|
| CPU | Slow | Low | Development, testing |
| GPU (NVIDIA) | Fast | High | Production, batch processing |
| Smaller batch | Faster | Lower | Real-time processing |
| Larger batch | Overall faster | Higher | Batch jobs overnight |

---

## Getting Help

If you encounter issues:

1. Check this guide's "Troubleshooting" section
2. Review `README.md` for API documentation
3. Check error messages in console output
4. Verify all steps in "Step 1-6" are complete

---

## Ready to Use

Once setup is complete:

```powershell
# Activate environment
venv\Scripts\Activate.ps1

# Run agent
python main.py
```

🎉 Your CivicSense AI Agent is ready to process complaints!

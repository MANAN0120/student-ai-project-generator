
import sys
import traceback

# Add current directory to path
import os
sys.path.append(os.getcwd())

with open("trace.log", "w", encoding="utf-8") as f:
    try:
        print("Attempting to import app.main...")
        import app.main
        print("Success!", file=f)
    except Exception:
        traceback.print_exc(file=f)
    except SystemExit as e:
        print(f"SystemExit: {e}", file=f)

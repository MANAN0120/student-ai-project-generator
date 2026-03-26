import sys
import traceback

try:
    import app.main
    print("main ok")
except Exception:
    with open("error.txt", "w") as f:
        f.write(traceback.format_exc())
    print("Error written to error.txt")

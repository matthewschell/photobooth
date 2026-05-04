import pygetwindow as gw
import time
from pynput.keyboard import Key, Controller

keyboard = Controller()
TARGET_APP = "OM Capture - OM Capture"

try:
    # 1. Find and Focus
    win = gw.getWindowsWithTitle(TARGET_APP)
    if win:
        om_win = win[0]
        om_win.activate()
        om_win.restore()
        print(f"Focused: {om_win.title}")
        time.sleep(0.6) # Give Windows extra time to settle

        # 2. The "Long Press" Trigger
        # Holding the key for 100ms mimics a physical finger better
        print("Sending Enter...")
        keyboard.press(Key.enter)
        time.sleep(0.1) 
        keyboard.release(Key.enter)

        # 3. Fail-safe: Try Spacebar immediately after
        time.sleep(0.2)
        print("Sending Space (as backup)...")
        keyboard.press(Key.space)
        time.sleep(0.1)
        keyboard.release(Key.space)

        print("SUCCESS: Trigger sequence sent.")
        
        # 4. Snap back to kiosk
        time.sleep(0.5)
        # keyboard.press(Key.alt)
        # keyboard.press(Key.tab)
        # keyboard.release(Key.tab)
        # keyboard.release(Key.alt)
        
    else:
        print(f"FAILED: Window '{TARGET_APP}' not found.")

except Exception as e:
    print(f"Error: {e}")
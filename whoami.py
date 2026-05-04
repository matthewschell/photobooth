import pygetwindow as gw
print("I can see these active windows:")
for title in gw.getAllTitles():
    if "OM" in title or "Capture" in title:
        print(f" >> '{title}'")
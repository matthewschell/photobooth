const { exec } = require('child_process');
const fs = require('fs');

// We are writing a raw VBScript file. 
// VBScript is ancient, incredibly aggressive, and rarely gets blocked by Windows.
const vbsScript = `
Set WshShell = WScript.CreateObject("WScript.Shell")

' 1. Find and focus OM Capture
Success = WshShell.AppActivate("OM Capture")

If Success Then
    ' 2. Wait 400ms for the window to fully accept input
    WScript.Sleep 400
    
    ' 3. Press Enter (~ is the VBScript symbol for the Enter key)
    WshShell.SendKeys "~"
    
    ' 4. Wait 100ms for the shutter to fire
    WScript.Sleep 100
    
    ' 5. Press Alt+Tab to instantly go back to the Photo Booth browser
    WshShell.SendKeys "%{TAB}"
    
    WScript.Echo "SUCCESS: Fired and Alt-Tabbed back!"
Else
    WScript.Echo "FAIL: Could not find OM Capture."
End If
`;

// Save the script
fs.writeFileSync('trigger.vbs', vbsScript);

console.log("Firing low-level VBScript...");

// Run the script using the native Windows cscript engine
exec('cscript //nologo trigger.vbs', (error, stdout, stderr) => {
    if (stdout) console.log("WINDOWS SAYS:\n" + stdout.trim());
    if (error) console.error("NODE ERRORS:\n" + error.message);
    console.log("--- Test Complete ---");
    
    // Clean up
    try { fs.unlinkSync('trigger.vbs'); } catch(e) {}
});
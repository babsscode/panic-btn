// popup.js

document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('startBtn');
    
    startBtn.addEventListener('click', () => {
        // Screen dimensions (full screen)
        const width = screen.availWidth;
        const height = screen.availHeight;
        
        chrome.windows.create({
            url: chrome.runtime.getURL("breathing.html"),
            type: "popup",
            left: 0,
            top: 0,
            width: width,
            height: height
        }, (window) => {
            if (chrome.runtime.lastError) {
                console.error("Window creation error:", chrome.runtime.lastError.message);
            } else {
                console.log("Breathing session window created:", window);
                // Close extension popup
                self.close();
            }
        });
    });
    
    // Hover affects
    startBtn.addEventListener('mouseenter', () => {
        startBtn.style.transform = 'scale(1.05)';
    });
    
    startBtn.addEventListener('mouseleave', () => {
        startBtn.style.transform = 'scale(1)';
    });
});
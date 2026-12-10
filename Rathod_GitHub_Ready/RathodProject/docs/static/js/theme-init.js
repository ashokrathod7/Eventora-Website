/* Theme / flash fix, runs before page paints */
(function() {
    try {
        const savedAccent = localStorage.getItem('eventora_accent_color') || '#f0a500';
        const savedAccentText = localStorage.getItem('eventora_accent_text_color') || '#000000';
        document.documentElement.style.setProperty('--accent', savedAccent);
        document.documentElement.style.setProperty('--accent-text', savedAccentText);
        const savedHex=savedAccent.replace('#','');
        if(/^[0-9a-fA-F]{6}$/.test(savedHex)){
          document.documentElement.style.setProperty('--accent-rgb',
            `${parseInt(savedHex.substring(0,2),16)},${parseInt(savedHex.substring(2,4),16)},${parseInt(savedHex.substring(4,6),16)}`);
        }
        
        const hex = savedAccent.replace('#','');
        const r = parseInt(hex.substring(0,2), 16);
        const g = parseInt(hex.substring(2,4), 16);
        const b = parseInt(hex.substring(4,6), 16);
        
        function shadeColor(color, percent) {
            let R = parseInt(color.substring(1,3),16);
            let G = parseInt(color.substring(3,5),16);
            let B = parseInt(color.substring(5,7),16);
            R = parseInt(R * (100 + percent) / 100);
            G = parseInt(G * (100 + percent) / 100);
            B = parseInt(B * (100 + percent) / 100);
            R = (R<255)?R:255; G = (G<255)?G:255; B = (B<255)?B:255;
            R = Math.max(0,R); G = Math.max(0,G); B = Math.max(0,B);
            let RR = ((R.toString(16).length===1)?"0"+R.toString(16):R.toString(16));
            let GG = ((G.toString(16).length===1)?"0"+G.toString(16):G.toString(16));
            let BB = ((B.toString(16).length===1)?"0"+B.toString(16):B.toString(16));
            return "#"+RR+GG+BB;
        }
        
        document.documentElement.style.setProperty('--accent-subtle', `rgba(${r},${g},${b},0.08)`);
        document.documentElement.style.setProperty('--accent-glow', `rgba(${r},${g},${b},0.25)`);
        document.documentElement.style.setProperty('--accent-hover', shadeColor(savedAccent, -20));
    } catch(e) {}
})();

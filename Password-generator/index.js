const characters = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z","a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z","0","1","2","3","4","5","6","7","8","9","~","`","!","@","#","$","%","^","&","*","(",")","_","-","+","=","{","[","}","]",",","|",":",";","<",">",".","?","/"];
const passwordButton = document.getElementById("first-pass");
const copyStatus = document.getElementById("copy-status");

function generate() {
    let password = "";

    for (let i = 0; i < 15; i++) {
        password += characters[Math.floor(Math.random() * characters.length)];
    }

    passwordButton.textContent = password;
    copyStatus.textContent = "";
}

async function copyPassword() {
    const password = passwordButton.textContent;

    if (!password) {
        return;
    }

    try {
        await navigator.clipboard.writeText(password);
        copyStatus.textContent = "Password copied!";
    } catch (error) {
        const textArea = document.createElement("textarea");
        textArea.value = password;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
        copyStatus.textContent = "Password copied!";
    }
}


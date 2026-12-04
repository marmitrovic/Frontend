

let points = 0 
let pointsG = 0

let homePoint = document.getElementById("home-team-points")
let guestPoint = document.getElementById("guest-team-points")

function onePoint(){
    points +=1
    homePoint.textContent = points   
}

function twoPoint(){
    points +=2
    homePoint.textContent = points   
}

function threePoint(){
    points +=3
    homePoint.textContent = points   
}


function guestOnePoint(){
    pointsG +=1
    guestPoint.textContent = pointsG  
}

function guestTwoPoint(){
    pointsG +=2
    guestPoint.textContent = pointsG  
}

function guestThreePoint(){
    pointsG +=3
    guestPoint.textContent = pointsG   
}

function restartGame(){
    homePoint.textContent = 0
    guestPoint.textContent = 0
 }
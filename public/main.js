
// svg stuff

let cellSize = 44;
let gap = 10;
cellSize += gap;
const gridPath = [
  { row: 1, col: 1 },
  { row: 1, col: 2 },
  { row: 2, col: 2 },
  { row: 3, col: 2 },
  { row: 3, col: 3 }
];

function cellCenter([row, col]) {
  return {
    x: col * cellSize + cellSize / 2,
    y: row * cellSize + cellSize / 2
  };
}

function drawPath(cells, svgId, type) {
    let color;
    if(type == "test"){
        color = "#dbd8c5";
    }else {
        color = "#aedfee";
    }
  if (cells.length < 2) return;

  const svg = document.getElementById(svgId);
  const points = cells.map(cellCenter);

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${points[i].x} ${points[i].y}`;
  }

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  path.setAttribute("stroke", color);
  path.setAttribute("stroke-width", "10");
  path.setAttribute("fill", "none");
  if(type == "test"){
    path.classList.add("test");
  }
  svg.appendChild(path);

}
function bluePath(){
    document.querySelectorAll(".test").forEach(pth => {
        pth.setAttribute("stroke", "#aedfee");
        pth.classList.remove("test");
    });
    

}
function deletePath(){
    const svg = $("#gridSvg");
    document.querySelectorAll(".test").forEach(pth => svg.removeChild(pth));
    
}
//drawPath(gridPath, "gridSvg");




let word = "";
let guessed = [];
let seq = [];
let wrdsFound = 0;
let wrdsTotal = 0;
const realDict = dictString.split("\n");

function $(e){
    return document.querySelector(e);
}
const board = $("#board");
const message = $("#message");


function getLetters(){
    let letters = [[],[], [], [], [], [], [], []];
    for(let i=0; i < 8; i++){
        for(let j=0; j < 6; j++){
            letters[i].push(Char_random());
        }
    }
    return letters;
}

let lastClickedRow = -1;
let lastClickedCol = -1; 
function isAWord(word){
    let l = 0;
    let r = realDict.length-1;
    let m, res;
    while (l <= r){
      m = Math.floor((l+r)/2);
      res = word.localeCompare(realDict[m]);
      if(res == 0){
        return true;
      }else if(res > 0){
        l = m+1;
      }else {
        r = m-1;
      }
    }
    return false; 
  }

function selectRight(reference, selected){  
    const wrd = reference[selected[0][0]][selected[0][1]];
    console.log("wrd: ");
    console.log(wrd);
    console.log("selected");
    console.log(selected);
    if(word != wrd) return "";
    if(selected.length != wrd.length) return "";
    for(let i=1; i < selected.length; i++){
        const s = selected[i];
        if(reference[s[0]][s[1]] != wrd){
            return "";
        }
    }
    return wrd;
}
let hintPercent = 0;

function addHint(){
    console.log("add hint");
    if(word.length < 4){
        message.innerHTML = "Too short";
    }else if(guessed.indexOf(word.toUpperCase()) != -1){
        message.innerHTML = "Already guessed";
    } else {
        if(hintPercent != 100){
            hintPercent += 25;
            $("#bar").style.width = hintPercent + "%";
            if(hintPercent == 100){
                $("#bar").style.display = "none";
                $("#hint").disabled =false;
                $("#hint").classList.add("able");
                $("#hint-text").style.color = "white";
            }
        }
        message.innerHTML = "Not it";
        guessed.push(word.toUpperCase());
    }
    

    setTimeout(() => {
        deletePath();
        selected = [];
        word = "";
        message.innerHTML = word;
        document.querySelectorAll(".btn").forEach(btn => btn.classList.remove("selected"));
        lastClickedRow = -1;
        lastClickedCol = -1;
    }, 1000)
}


function notInWordList(){
    message.innerHTML = "Not in word list";
    // add shaking 
    setTimeout(() => {
        deletePath();
        selected = [];
        word = "";
        message.innerHTML = word;
        document.querySelectorAll(".btn").forEach(btn => btn.classList.remove("selected"));
        lastClickedRow = -1;
        lastClickedCol = -1;
    }, 1000)
}
function eraseRef(reference, wrd){
    for(let i=0; i < 8; i++){
        for(let j=0; j < 6; j++){
            if(reference[i][j] == wrd.toUpperCase()){
                reference[i][j] = "0";
            }
        }
    }
    return reference;
}
function hintDisplay(reference, wrd){
    console.log(reference);
    console.log(wrd);
    for(let i=0; i < 8; i++){
        for(let j=0; j < 6; j++){
            if(reference[i][j] == wrd){
                $(`#letter-${i}${j}`).classList.add("dotted");
            }
        }
    }
}   
function addEvents(reference){
    let selected = [];
    document.querySelectorAll(".btn").forEach(button => {
        button.addEventListener("click", () => {
            if(button.getAttribute("done") == "false"){
                let row = button.getAttribute("row");
                let col = button.getAttribute("col");
                if(lastClickedRow == -1){
                    word += button.getAttribute("letter");
                    message.innerHTML = word;
                    button.classList.add("selected");
                    lastClickedRow = button.getAttribute("row");
                    lastClickedCol = button.getAttribute("col");
                    selected.push([lastClickedRow, lastClickedCol]);
                }else {
                    if(lastClickedRow == row && lastClickedCol == col || button.classList.contains("selected")){
                        // process words
                        let wrd = selectRight(reference, selected);
                        if(wrd != ""){
                            // word is good
                            wrdsFound++;
                            seq.push("blue");
                            $("#wrds-found").innerText = wrdsFound;
                            document.querySelectorAll(".btn").forEach(btn => {
                                if(btn.classList.contains("selected")){
                                    btn.classList.remove("selected")
                                    btn.classList.add("correct")
                                    btn.setAttribute("done", true);
                                }
                                selected = [];
                                word = "";
                                message.innerHTML = word;
                                lastClickedRow = -1;
                                lastClickedCol = -1;
                            });
                            bluePath();
                            reference = eraseRef(reference, wrd);

                            if(wrdsFound == wrdsTotal){
                                setTimeout(() => {
                                    $("#content").style.display = "none";
                                    $("#end-screen").style.display = "flex";
                                    $("#end-screen").style.height = "100vh";
                                    $("#x").addEventListener("click", () => {
                                        $("#end-screen").style.height = "0vh";
                                        $("#end-screen").style.display = "none";
                                        $("#content").style.display = "flex";
                                    })
                                    $("#user").removeChild($("#hint"));
                                    $("#view-results").style.display = "block";
                                    $("#view-results").addEventListener("click", () => {
                                        $("#content").style.display = "none";
                                        $("#end-screen").style.display = "flex";
                                        $("#end-screen").style.height = "100vh";
                                    });
                                    let hintsNum = 0;
                                    seq.forEach(thing => {
                                        if(thing == "hint"){
                                            $("#hints-graphic").innerHTML += `<div class="hint">💡</div>`;
                                            hintsNum++;
                                        }else {
                                            $("#hints-graphic").innerHTML += `<div class="circle"></div>`;
                                        }
                                    });
                                    $("#how-many-hints").innerText = hintsNum;
                                    
                               
                                }, 1000)
                                
                            }
                            
                        }else {
                            let wrd = message.innerText;
                            let isOrder = false;
                            for(let i=0; i < 8; i++){
                                for(let j=0; j < 6; j++){
                                    if(reference[i][j] == wrd.toUpperCase()){
                                        isOrder = true;
                                        break;
                                    }
                                }
                            }
                            if(isOrder){
                                message.innerHTML = "Wrong order";
                                setTimeout(() => {
                                    deletePath();
                                    selected = [];
                                    word = "";
                                    message.innerHTML = word;
                                    document.querySelectorAll(".btn").forEach(btn => btn.classList.remove("selected"));
                                    lastClickedRow = -1;
                                    lastClickedCol = -1;
                                }, 1000)
                            }else {
                                if(wrd.length < 4 || isAWord(wrd)){
                                    addHint();
                                }else {
                                    notInWordList();
                                }
                            }
                            selected = [];
                            
                            
                        }
                    }else if(Math.abs(lastClickedRow - row) <= 1&& Math.abs(lastClickedCol - col) <= 1){
                        word += button.getAttribute("letter");
                    message.innerHTML = word;
                    button.classList.add("selected");
                    
                    lastClickedRow = button.getAttribute("row");
                    lastClickedCol = button.getAttribute("col");
                    selected.push([lastClickedRow, lastClickedCol]);
                    drawPath(selected, "gridSvg", "test");
                    console.log("PUSH");
                    }else {
                        deletePath();
                        document.querySelectorAll(".btn").forEach(btn => btn.classList.remove("selected"));
                        word = "";
                        message.innerHTML = word;
                        lastClickedRow = -1;
                    lastClickedCol = -1;
                    selected = [];
                    }
                }
            }
        });
    })
    $("#hint").addEventListener('click', () => {
        let found = false;
        for(let i=0; i < 8 && !found; i++){
            for(let j=0; j < 6 & !found; j++){
                if(reference[i][j] != "0"){
                    hintDisplay(reference, reference[i][j]);
                    found = true;
                }
            }
        }
        if(found) seq.push("hint");
        $("#hint").classList.remove("able");
        $("#hint-text").style.color = "black";
        $("#hint").disabled = true;
        $("#bar").style.display = "block";
        hintPercent = 0;
        $("#bar").style.width = hintPercent + "%";
    })
}
function removeBraces(jsonStr) {
    return jsonStr.replace(/[{}]/g, '');
}
function trimJsonArrayString(str) {
    const start = str.indexOf('[');
    const end = str.lastIndexOf(']');
  
    if (start === -1 || end === -1 || end <= start) {
      throw new Error('Invalid JSON array string');
    }
  
    return str.slice(start, end + 1);
}
function sumOfArray(arr){
    let sum = 0;
    arr.forEach(wrd => sum += wrd.length);
    return sum;
}

// async function sendMessage(msg, topic) {
//     console.log("loading...");
//     console.log( JSON.stringify({ msg }));
//     const response = await fetch('/ollama', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({ msg })
//     });
  
//     const data = await response.json();
//     console.log(data);
//     console.log(data.response.message.content);
//     const trimmed = removeBraces(trimJsonArrayString(data.response.message.content));
//     let arr = JSON.parse(trimmed);
//     console.log(arr);
//     let summ = sumOfArray(arr);
//     if( summ == 48) {
//         console.log("VALID");
//         game(arr);
//     } else {
//         console.log(sumOfArray(arr));
//         if(Math.abs(summ - 48) < 3){
//             genOne(topic, arr, -1);
//         }else {
//             sendMessage(`Respond only with a JSON array of words, nothing else. Generate an array of words related to ${topic}. There must be exactly 48 letters in total. No word can be a substring of another.`, topic)
//         }
        
//     } 
// }
function fillBoard(words){
    $("#loading-msg").innerHTML = "Arranging letters...";
    const input = placeWordsOnGrid(words);
    let letters = input.grid;
    let reference = input.reference;
    for(let i=0; i < 8; i++){
        for(let j=0; j < 6; j++){
            board.innerHTML += `       <div class="letter">
                <button class="btn letter" id="letter-${i}${j}" row="${i}" col = "${j}" letter="${letters[i][j]}" done="false">${letters[i][j]}</button></div>
                `
        }
    }
    addEvents(reference);
    $("#content").style.display = "flex";
    $("#loading").style.display = "none";
    console.log(reference);
}  
function getPrompt(topic, length, allwords, notgood=[]){
    if(notgood.length == 0){
        return `Respond with a single word, nothing else. Generate a ${length}-letter word that is related to ${topic}.${allwords.length != 0 ? `It must also not contain or be contained within any of these words: ${allwords}.` : ''}`;
    }else {
        return `Respond with a single word, nothing else. Generate a ${length}-letter word that is related to ${topic} that is not one of the following: ${notgood}. ${allwords.length != 0 ? `It must also not contain or be contained within any of these words: ${allwords}.` : ''}  `;
    }
    
    
    //return `Respond only with a JSON array of words, nothing else. Generate an array of words related to ${topic}. There must be exactly 48 letters in total. No word can be a substring of another.`
}
function split48(){
    let lengths = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    let min = 6;
    let max = 9;
    let total = 48;
    while(total > 4) {
        let chosen = min + Math.floor(Math.random() * (max-min));
        if(chosen > total) chosen = total;
        total -= chosen;
        lengths[chosen]++;
    }
    
    if(total != 0){
        for(let i=min; i <= max; i++){
            if(lengths[i] != 0){
                lengths[i]--;
                lengths[i+total]++;
                break;
            }
        }
    } 
    return lengths
}
async function getTheWords(topic){
    const lengths = split48();

    let words = [];
    for(let i=0; i < 13; i++){
        let nogood = [];
        for(let j=0; j < lengths[i]; j++){
            let word = "";
            do {
                const response = await fetch('/llm', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({ msg: getPrompt(topic, i, words, nogood) })
              });
              const data = await response.json();
              console.log(data);
              word = data.response.choices[0].message.content;
              console.log(word);
              word = word.replace(/\./g, '');
              word = word.toUpperCase();
            } while (word.length != i || nogood.indexOf(word) != -1);
            words.push(word);
            nogood.push(word);
        }
    }
    $("#wrds-total").innerText = words.length;
    wrdsTotal = words.length;
    return words;
   
}
// async function genOne(topic, words, inputLen){
//     console.log("badwords: ");
//     console.log(words);
//     console.log(sumOfArray(words));
//     let newWrdLen = inputLen;
//     if(inputLen == -1){
//         let wrLen, newLen;
//         if(sumOfArray(words) > 48){
//         // find largest word
//         let bigI = 0;
//         for(let i=0; i < words.length; i++){
//             if(words[i].length > words[bigI].length){
//                 bigI = i;
//             }
//         }
//         console.log("bigword: ");
//         console.log(words[bigI]);

//         wrLen= words[bigI].length;

//         console.log("wrlen: ");
//         console.log(wrLen);

//         words.splice(bigI, 1);
//         newLen = sumOfArray(words); //- wrLen;
//     }else {
//         let smI = 0;
//         for(let i=0; i < words.length; i++){
//             if(words[i].length < words[smI].length){
//                 smI = i;
//             }
//         }
//         wrLen= words[smI].length;
//         words.splice(smI, 1);
//         newLen = sumOfArray(words); // - wrLen;
//     }
//         console.log(`newlen: ${newLen}`);
//         newWrdLen = 48-newLen;
//     }
//     let wrdString = "";
//     for(let i=0; i < words.length; i++){
//         wrdString += words[i];
//         if(i != words.length-1){
//             wrdString += ", "
//         }
//     }
//     const response = await fetch('/ollama', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({ msg: `Respond with a single word, no other characters. Generate a word related to ${topic} that is ${newWrdLen} letters long and is not one of the following: ${wrdString}` })
//       });
//     const data = await response.json();
//     const word = data.response.message.content;
//     if(word.length == newWrdLen && words.indexOf(word) == -1){
//         words.push(word);
//         console.log("valid in genOne");
//         console.log(`valid word: ${word}`);
//         console.log(`valid length: ${newWrdLen}`);
//         console.log(sumOfArray(words));
//         console.log(words);
//         game(words);
//     }else {
//         genOne(topic, words, newWrdLen);
//     }
// }
const topicPrompt = "Respond with one or two words, nothing else. Generate a completely random theme. It can be from any domain — science, history, fantasy, pop culture, hobbies. It must be simple, realistic, yet random. It should not be similar to anything that you have generated before. "// Avoid repeating popular or overused topics like space or AI.";
async function getTopic(){
    const response = await fetch('/llm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ msg: topicPrompt })
      });
      const data = await response.json();
      console.log(data);
      let topic = data.response.choices[0].message.content;
      $("#loading-msg").innerHTML = "Generating words...";
      $("#topic").innerHTML = topic;
      $("#topic-quote").innerHTML = topic;
      const words = await getTheWords(topic);
      console.log(words);
      game(words);
      //sendMessage(  `Respond only with a JSON array of words, nothing else. Generate an array of words related to ${topic}. There must be exactly 48 letters in total. No word can be a substring of another.`, topic)
}

//getTopic();

// let sum = 0;
// rizz.forEach(wrd => sum += wrd.length);
// console.log(sum);


//const words = ['Fluxes', 'Quanta', 'Vibrations', 'Entanglements', 'Uncertainties'];
function placeWordsOnGrid(words, rows = 8, cols = 6) {
    console.log("Calling the func");
    let grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    let grid2 = grid.map(row => [...row]);
    let reference = grid.map(row => [...row]);
    let ref2 = reference.map(row =>[...row]);
    const directions = [
      [0, 1],   // right
      [1, 0],   // down
      [1, 1],   // diagonal down-right
      [0, -1],  // left
      [-1, 0],  // up
      [-1, -1], // diagonal up-left
      [1, -1],  // diagonal down-left
      [-1, 1],  // diagonal up-right
    ];
    function placeLetter(word, letterIndex, row, col){
        if(letterIndex == word.length) return true;
        let valid = [];
        for(let i=0; i < directions.length; i++){
            const dir = directions[i];
            const [dr, dc] = dir;
            const r = row + dr;
            const c = col + dc;
            if (r < 0 || r >= rows || c < 0 || c >= cols){}else{
                const cell = grid2[r][c];
                if (cell == null)  {
                    valid.push(dir);
                }
            }
        } 
      if(valid.length == 0) return false;
      else {
        const realDir = valid[Math.floor(Math.random() * valid.length)];
        const [dr, dc] = realDir;
        const r = row + dr;
        const c = col + dc;
        grid2[r][c] = word[letterIndex];
        ref2[r][c] = word;
        return placeLetter(word, letterIndex+1, r, c);
      }
    }
    function canPlace(word, row, col) {
        return placeLetter(word, 0, row, col)
    }
    let restart = false;
    let att = 0;
    do {
        console.log("STARTING OVER--------------------------------------")
        grid = Array.from({ length: rows }, () => Array(cols).fill(null));
        grid2 = grid.map(row => [...row]);
        reference = grid.map(row => [...row]);
        ref2 = reference.map(row =>[...row]);
        restart = false;
        for (const word of words) {
           // console.log(`${word}-----`);
          let placed = false;
          const maxAttempts = 100;
      
          for (let attempt = 0; attempt < maxAttempts && !placed; attempt++) {
            let row = Math.floor(Math.random() * rows);
            let col = Math.floor(Math.random() * cols);
            
            
            while(grid[row][col] !== null) {
                //console.log("inside a while loop");
                row = Math.floor(Math.random() * rows);
                col = Math.floor(Math.random() * cols);
            }
            //console.log(`${row}, ${col}`);
            //console.log(grid);
            if (canPlace(word, row, col)) {
            //console.log("placing success");
            //console.log(grid2);
              placed = true;
              grid = grid2.map(row => [...row]);
              reference = ref2.map(row => [...row]);
              //console.log("updated: ");
              //console.log(grid);
            }else {
                //console.log("FAILED");
                //console.log(grid2);
                
                grid2 = grid.map(row => [...row]);
                ref2 = reference.map(row => [...row]);
                //console.log("fixed: ");
                //console.log(grid)
                
                
            }
          }
          if (!placed) {
            console.log("MAX EXCEEDED RESTARTING")
            restart = true;
            break;
           }
        }
        att++;
    }while(restart && att < 5000);
    console.log("attempts: ");
    console.log(att);
    return {grid, reference}
  }


function game(words){
    fillBoard(words);
   
}

getTopic();
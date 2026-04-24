console.log("SCRIPT START");


// ⭐ GLOBAL SAVE VARIABLES
let unlockedTitles = [];
let unlockedPets = [];
let unlockedPickaxes = [];
let unlockedThemes = [];

let equippedTitle = null;
let equippedPet = null;
let equippedPickaxe = null;
let equippedTheme = null;

// ⭐ SAVE GAME
function saveGame() {
  const data = {
    money,
    moneyPerClick,
    upgradeCost,
    level,
    autoClickers,
    autoCost,
    buffActive,
    buffCost,
    buffTimer,
    rebirths,
    rebirthRequirement,
    multiplier,
    autoMinerSpeed,
    autoMinerSpeedCost,
    clickMultiplier,
    autoSpeedBoost,
    globalBuff,
    unlockedTitles,
    unlockedPets,
    unlockedPickaxes,
    unlockedThemes,
    equippedTitle,
    equippedPet,
    equippedPickaxe,
    equippedTheme
  };

  localStorage.setItem("saveData", JSON.stringify(data));
}

// ⭐ LOAD GAME
function loadGame() {
  const saved = JSON.parse(localStorage.getItem("saveData"));
  if (!saved) return;

  money = saved.money ?? 0;
  moneyPerClick = saved.moneyPerClick ?? 1;
  upgradeCost = saved.upgradeCost ?? 50;
  level = saved.level ?? 1;

  autoClickers = saved.autoClickers ?? 0;
  autoCost = saved.autoCost ?? 100;

  buffActive = saved.buffActive ?? false;
  buffCost = saved.buffCost ?? 250;
  buffTimer = saved.buffTimer ?? 0;

  rebirths = saved.rebirths ?? 0;
  rebirthRequirement = saved.rebirthRequirement ?? 5;
  multiplier = saved.multiplier ?? 1.0;

  autoMinerSpeed = saved.autoMinerSpeed ?? 1;
  autoMinerSpeedCost = saved.autoMinerSpeedCost ?? 250;

  clickMultiplier = saved.clickMultiplier ?? 1;
  autoSpeedBoost = saved.autoSpeedBoost ?? 0;
  globalBuff = saved.globalBuff ?? 0;

  unlockedTitles = saved.unlockedTitles ?? [];
  unlockedPets = saved.unlockedPets ?? [];
  unlockedPickaxes = saved.unlockedPickaxes ?? [];
  unlockedThemes = saved.unlockedThemes ?? [];

  equippedTitle = saved.equippedTitle ?? null;
  equippedPet = saved.equippedPet ?? null;
  equippedPickaxe = saved.equippedPickaxe ?? null;
  equippedTheme = saved.equippedTheme ?? null;

  document.getElementById("count").textContent = money;
  updateInventory();
  updateEquippedDisplay();
}

let username = localStorage.getItem("username") || "";  // ⭐ MOVED HERE

window.onload = () => {

  loadGame();

  function showUsernamePopup() {
    document.getElementById("usernamePopup").classList.remove("hidden");
  }

  function hideUsernamePopup() {
    document.getElementById("usernamePopup").classList.add("hidden");
  }

  document.getElementById("saveUsernameBtn").onclick = () => {
    let input = document.getElementById("usernameInput").value.trim();

    if (input.length < 3) {
      alert("Username must be at least 3 characters");
      return;
    }

    username = input;
    localStorage.setItem("username", username);
    hideUsernamePopup();
  };

  if (!username) {
    showUsernamePopup();
  }

  function loadLeaderboard() {
    firebase.database().ref("leaderboard")
      .orderByChild("score")
      .limitToLast(25)
      .on("value", snapshot => {

        let data = snapshot.val();
        if (!data) {
          document.getElementById("leaderboard").innerHTML = "No scores yet";
          return;
        }

        let entries = Object.values(data).sort((a, b) => Number(b.score) - Number(a.score));

        let html = "";
        entries.forEach((entry, i) => {
          const safeScore = Number(entry.score) || 0;
          html += `<div>${i + 1}. ${entry.name}: ₿${formatNumber(safeScore)}</div>`;
        });

        document.getElementById("leaderboard").innerHTML = html;
      });
  }

  loadLeaderboard();
  setInterval(submitLiveScore, 1000);
};

// ==============================
// ⭐ YOUR ORIGINAL GAME VARIABLES
// ==============================
let money = 0;
let moneyPerClick = 1;
let upgradeCost = 50;
let level = 1;

let autoClickers = 0;
let autoCost = 100;

let buffActive = false;
let buffCost = 250;
let buffTimer = 0;

let rebirths = 0;
let rebirthRequirement = 5;
let multiplier = 1.0;

let autoMinerSpeed = 1;
let autoMinerSpeedCost = 250;
let autoMinerInterval = 1000; 
let autoMinerLoop;

let clickMultiplier = 1;
let autoSpeedBoost = 0;
let globalBuff = 0;

// ⭐ OLD MONEY LOAD (kept for compatibility)
let savedMoney = localStorage.getItem("money");
if (savedMoney !== null) {
  money = parseInt(savedMoney);
  document.getElementById("count").textContent = money;
}

// ==============================
// ⭐ CASE SYSTEM (unchanged)
// ==============================
const caseRewards = [
  { type: "title", chance: 25 },
  { type: "pet", chance: 25 },
  { type: "pickaxe", chance: 25 },
  { type: "theme", chance: 20 },
  { type: "coinRain", chance: 5 }
];

const titles = [
  "Rookie Miner",
  "Crypto Knight",
  "Block Breaker",
  "Legendary Digger",
  "Satoshi’s Shadow",
  "Quantum Prospector",
  "Deep Core Diver",
  "Nebula Harvester",
  "Iron Pick Pro",
  "Master of Minerals"
];

const pets = [
  "Crypto Cat",
  "Mining Dog",
  "Robo‑Hamster",
  "Spark Slime",
  "Mini‑Drone",
  "Lava Gecko",
  "Frost Fox",
  "Byte Beetle",
  "Nano Turtle",
  "Plasma Parrot"
];

const pickaxeSkins = [
  "Golden Pickaxe",
  "Diamond Pickaxe",
  "Neon Pickaxe",
  "Shadow Pickaxe",
  "Rainbow Pickaxe",
  "Cyber Pickaxe",
  "Molten Pickaxe",
  "Frostbite Pickaxe",
  "Galaxy Pickaxe",
  "Emerald Pickaxe"
];

const themes = [
  "Neon Theme",
  "Ice Theme",
  "Fire Theme",
  "Pixel Mode",
  "Galaxy Theme",
  "Forest Theme",
  "Cyber Grid",
  "Sunset Glow",
  "Crystal Blue"
];

const pickaxeAbilities = {
  "Golden Pickaxe": { type: "click", value: 1.2 },
  "Diamond Pickaxe": { type: "click", value: 2.5 },
  "Neon Pickaxe": { type: "speed", value: 5.2 },
  "Shadow Pickaxe": { type: "buff", value: 4.3 },
  "Rainbow Pickaxe": { type: "click", value: 2.0 },
  "Cyber Pickaxe": { type: "speed", value: 6.4 },
  "Molten Pickaxe": { type: "buff", value: 4.6 },
  "Frostbite Pickaxe": { type: "speed", value: 8.3 },
  "Galaxy Pickaxe": { type: "click", value: 5.8 },
  "Emerald Pickaxe": { type: "buff", value: 4.25 }
};

const petAbilities = {
  "Crypto Cat": { type: "speed", value: 2.5 },
  "Mining Dog": { type: "click", value: 1.1 },
  "Robo‑Hamster": { type: "buff", value: 1.3 },
  "Spark Slime": { type: "speed", value: 3.7 },
  "Mini‑Drone": { type: "click", value: 1.2 },
  "Lava Gecko": { type: "buff", value: 6.5 },
  "Frost Fox": { type: "speed", value: 4.1 },
  "Byte Beetle": { type: "click", value: 2.8 },
  "Nano Turtle": { type: "speed", value: 4.4 },
  "Plasma Parrot": { type: "buff", value: 1.3 }
};

// ==============================
// ⭐ INVENTORY SYSTEM (FULLY FIXED)
// ==============================
function updateInventory() {
  document.getElementById("equippedTitle").textContent = equippedTitle || "None";
  document.getElementById("equippedPet").textContent = equippedPet || "None";
  document.getElementById("equippedPickaxe").textContent = equippedPickaxe || "None";
  document.getElementById("equippedTheme").textContent = equippedTheme || "None";
}




document.getElementById("inventoryButton").onclick = () => {
  document.getElementById("inventoryMenu").classList.remove("hidden");
};

document.getElementById("closeInventory").onclick = () => {
  document.getElementById("inventoryMenu").classList.add("hidden");
};

document.addEventListener("click", e => {
  const itemDiv = e.target.closest(".invItem");
  if (!itemDiv) return;

  const item = itemDiv.dataset.value;
  if (!item) return;

  // EQUIP TITLE
  if (unlockedTitles.includes(item)) {
    equippedTitle = item;
    applyTitleAbility(item);
  }

  // EQUIP PET
  else if (unlockedPets.includes(item)) {
    equippedPet = item;
    const ability = petAbilities[item];
    if (ability) applyPetAbility(ability);
  }

  // EQUIP PICKAXE
  else if (unlockedPickaxes.includes(item)) {
    equippedPickaxe = item;
    const ability = pickaxeAbilities[item];
    if (ability) applyPickaxeAbility(ability);
  }

  // EQUIP THEME
  else if (unlockedThemes.includes(item)) {
    equippedTheme = item;
    applyTheme(item);
  }

  updateInventory();
  saveGame();
});




  function formatNumber(num) {
  num = Number(num) || 0;

  if (num < 1000) return num.toString();

  const units = ["", "K", "M", "B", "T", "Q", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  let unitIndex = 0;

  while (num >= 1000 && unitIndex < units.length - 1) {
    num /= 1000;
    unitIndex++;
  }

  return num.toFixed(1).replace(/\.0$/, "") + units[unitIndex];
}

  function submitLiveScore() {
    if (!username) return;
    if (typeof money === "undefined") return;

    firebase.database().ref("leaderboard/" + username).set({
      name: username,
      score: money
    });
  }




function applyTheme(theme) {
  document.body.style.background = "";
  document.body.style.color = "";
  document.body.style.imageRendering = "auto";

  if (theme === "Neon Theme") {
    document.body.style.background = "#0f0f0f";
    document.body.style.color = "#00ffff";
  } else if (theme === "Ice Theme") {
    document.body.style.background = "#dff6ff";
    document.body.style.color = "#003f5c";
  } else if (theme === "Fire Theme") {
    document.body.style.background = "#2b0000";
    document.body.style.color = "#ff4500";
  } else if (theme === "Pixel Mode") {
    document.body.style.background = "#222";
    document.body.style.color = "#fff";
    document.body.style.imageRendering = "pixelated";
  } else if (theme === "Galaxy Theme") {
    document.body.style.background = "#0a001a";
    document.body.style.color = "#9d4dff";
  } else if (theme === "Forest Theme") {
    document.body.style.background = "#0b3d0b";
    document.body.style.color = "#d4f8d4";
  } else if (theme === "Cyber Grid") {
    document.body.style.background = "#001f2e";
    document.body.style.color = "#00eaff";
  } else if (theme === "Sunset Glow") {
    document.body.style.background = "#ff9a3c";
    document.body.style.color = "#2b1b00";
  } else if (theme === "Crystal Blue") {
    document.body.style.background = "#b3e5ff";
    document.body.style.color = "#00334d";
  }
}

function applyTitleAbility(title) {
  // Titles don’t affect stats unless you want them to.
  console.log("Equipped title:", title);
}


function applyPetAbility(ability) {
  if (ability.type === "click") {
    clickMultiplier = ability.value;
  }

  if (ability.type === "speed") {
    autoSpeedBoost = ability.value;
  }

  if (ability.type === "buff") {
    globalBuff = ability.value;
  }

  console.log("Pet ability applied:", ability);
}

function applyPickaxeAbility(ability) {
  if (ability.type === "click") {
    clickMultiplier = ability.value;
  }

  if (ability.type === "speed") {
    autoSpeedBoost = ability.value;
  }

  if (ability.type === "buff") {
    globalBuff = ability.value;
  }

  console.log("Pickaxe ability applied:", ability);
}




// ⭐ FIXED SUBMENU CLOSE
document.getElementById("closeSubMenu").onclick = () => {
  document.getElementById("inventorySubMenu").classList.add("hidden");
  document.getElementById("inventoryMenu").classList.remove("hidden");
};


// ⭐ FIXED CLOSE INVENTORY
document.getElementById("closeInventory").onclick = () => {
  document.getElementById("inventoryMenu").classList.add("hidden");
};





// ⭐ UI ELEMENTS
const moneyImg = document.getElementById("money");
const count = document.getElementById("count");
const upgrade = document.getElementById("upgrade");
const levelDisplay = document.getElementById("level");

const buyAuto = document.getElementById("buyAuto");
const buyBuff = document.getElementById("buyBuff");

const autoCount = document.getElementById("autoCount");
const buffStatus = document.getElementById("buffStatus");

const openCaseBtn = document.getElementById("openCaseBtn");
const casePopup = document.getElementById("casePopup");
const caseReward = document.getElementById("caseReward");
const closeCaseBtn = document.getElementById("closeCaseBtn");
const spinner = document.getElementById("spinner");
const caseResult = document.getElementById("caseResult");

const openMiniCaseBtn = document.getElementById("openMiniCaseBtn");
const miniCaseResult = document.getElementById("miniCaseResult");

const rebirthBtn = document.getElementById("rebirthBtn");
const rebirthInfo = document.getElementById("rebirthInfo");

const buySpeed = document.getElementById("buySpeed");
const speedLevel = document.getElementById("speedLevel");

const tailsBtn = document.getElementById("tailsBtn");
const coinAmount = document.getElementById("coinAmount");
const coinResult = document.getElementById("coinResult");

  firebase.initializeApp(window.firebaseConfig);
  const db = firebase.database();



// ⭐ SAVE GAME (your version)
function saveGame() {
  const data = {
    money,
    level,
    rebirths,
    multiplier,
    moneyPerClick,
    autoClickers,
    autoMinerSpeed,
    unlockedTitles,
    unlockedPets,
    unlockedPickaxes,
    unlockedThemes,
    equippedTitle,
    equippedPet,
    equippedPickaxe,
    equippedTheme
  };

  localStorage.setItem("bitcoinClickerSave", JSON.stringify(data));
}


// ⭐ LOAD GAME (your version)
function loadGame() {
  const saved = localStorage.getItem("bitcoinClickerSave");
  if (!saved) return;

  const data = JSON.parse(saved);

  money = data.money ?? 0;
  level = data.level ?? 1;
  rebirths = data.rebirths ?? 0;
  multiplier = data.multiplier ?? 1;
  moneyPerClick = data.moneyPerClick ?? 1;
  autoClickers = data.autoClickers ?? 0;
  autoMinerSpeed = data.autoMinerSpeed ?? 1;

  unlockedTitles = data.unlockedTitles ?? [];
  unlockedPets = data.unlockedPets ?? [];
  unlockedPickaxes = data.unlockedPickaxes ?? [];
  unlockedThemes = data.unlockedThemes ?? [];

  equippedTitle = data.equippedTitle || "None";
  equippedPet = data.equippedPet || "None";
  equippedPickaxe = data.equippedPickaxe || "None";
  equippedTheme = data.equippedTheme || "None";


  count.textContent = Math.floor(money);
  levelDisplay.textContent = `Level: ${level}`;
  rebirthInfo.textContent = `Rebirths: ${rebirths} | Multiplier: ${multiplier.toFixed(1)}×`;

  updateInventory();
  updateEquippedDisplay();
  startAutoMiner();
}


  function updateEquippedDisplay() {
  document.getElementById("equippedTitle").textContent =
    equippedTitle ? equippedTitle : "None";

  document.getElementById("equippedPet").textContent =
    equippedPet ? equippedPet : "None";

  document.getElementById("equippedPickaxe").textContent =
    equippedPickaxe ? equippedPickaxe : "None";

  document.getElementById("equippedTheme").textContent =
    equippedTheme ? equippedTheme : "None";
}


  // ---------- BUTTONS / LOGIC ----------

  buySpeed.onclick = () => {
    if (money >= autoMinerSpeedCost) {
      money -= autoMinerSpeedCost;

      autoMinerSpeed += 0.5;
      autoMinerSpeedCost *= 2;

      autoMinerInterval = 1000 / autoMinerSpeed;
      startAutoMiner();

      buySpeed.textContent = `Auto‑Miner Speed (Cost: ₿${autoMinerSpeedCost})`;
      speedLevel.textContent = `Speed: ${autoMinerSpeed}x`;
      count.textContent = formatNumber(money);
    }
  };

rebirthBtn.onclick = () => {
  if (level < rebirthRequirement) {
    rebirthBtn.textContent = `Need Level ${rebirthRequirement}`;
    setTimeout(() => {
      rebirthBtn.textContent = `Rebirth (Requires Level ${rebirthRequirement})`;
    }, 2000);
    return;
  }

  // Increase rebirth count and multiplier
  rebirths++;
  multiplier += 0.5;

  // Reset core stats
  money = 0;
  level = 1;
  moneyPerClick = 1 * multiplier;

  // Reset upgrade cost
  upgradeCost = 50;
  upgrade.textContent = `Upgrade Click (Cost: ₿${formatNumber(upgradeCost)})`;

  // Increase next requirement
  rebirthRequirement += 5;

  // Update UI
  count.textContent = formatNumber(money);
  levelDisplay.textContent = `Level: ${formatNumber(level)}`;
  rebirthBtn.textContent = `Rebirth (Requires Level ${rebirthRequirement})`;
  rebirthInfo.textContent = `Rebirths: ${formatNumber(rebirths)} | Multiplier: ${multiplier.toFixed(1)}×`;

  // Save
  localStorage.setItem("money", money);
};


  moneyImg.onclick = () => {
      let base = moneyPerClick;

      let clickGain = base * clickMultiplier;
      clickGain += globalBuff;
      if (buffActive) clickGain *= 2;

      money += clickGain;
      count.textContent = formatNumber(money);
      localStorage.setItem("money", money); // ⭐ SAVE HERE
  };

  openMiniCaseBtn.onclick = () => {
      if (money < 500) {
        miniCaseResult.textContent = "Insufficient funds (₿500 needed)";
        setTimeout(() => {
          miniCaseResult.textContent = "Smaller case, smaller prize!";
        }, 3000);
        return;
      }

      money -= 500;
      count.textContent = formatNumber(money);
      localStorage.setItem("money", money); // ⭐ SAVE HERE

      casePopup.classList.remove("hidden");
      caseReward.textContent = "";
      spinner.textContent = "Spinning...";

      let spinSpeed = 50;
      let spinInterval = setInterval(() => {
        let randomNum = Math.floor(Math.random() * 1500) + 1;
        spinner.textContent = randomNum;
      }, spinSpeed);

      setTimeout(() => { spinSpeed = 100; }, 500);
      setTimeout(() => { spinSpeed = 150; }, 900);

      setTimeout(() => {
        clearInterval(spinInterval);

        let reward = Math.floor(Math.random() * (1500 - 100 + 1)) + 100;

        spinner.textContent = reward;
        caseReward.textContent = `You won ₿${reward}!`;

        money += reward;
        count.textContent = formatNumber(money);
        localStorage.setItem("money", money); // ⭐ SAVE HERE
      }, 1500);

      
  };

    function getCaseRewardType() {
      const types = ["title", "pet", "pickaxe", "theme", "coinRain"];
      return types[Math.floor(Math.random() * types.length)];
    }



  upgrade.onclick = () => {
      if (money >= upgradeCost) {
        money -= upgradeCost;
        localStorage.setItem("money", money); // ⭐ SAVE HERE

        moneyPerClick++;
        level++;

        upgradeCost = Math.floor(upgradeCost * 1.5);

        upgrade.textContent = `Upgrade Click (Cost: ₿${upgradeCost})`;
        count.textContent = formatNumber(money);
        levelDisplay.textContent = `Level: ${level}`;
      }
  };

  buyAuto.onclick = () => {
    if (money >= autoCost) {
      money -= autoCost;
      autoClickers++;

      autoCost = Math.floor(autoCost * 1.4);

      buyAuto.textContent = `Buy Auto‑Miner (Cost: ₿${autoCost})`;
      autoCount.textContent = `Auto‑Miner: ${autoClickers}`;
      count.textContent = formatNumber(money);

      let orb = document.createElement("img");
      orb.src = "https://lh3.googleusercontent.com/IUKq2-WG45fTn1KpEpfbZxXZ7ZsXS706rZGwRJELfpB9PRBsk9fRBTA_YJISGm3SV0Of_dUatSQYFyvKnMWvLg=s400";
      orb.classList.add("orbit");
      orb.style.transform = `rotate(${Math.random() * 360}deg) translateX(120px)`;
      document.getElementById("orbitContainer").appendChild(orb);
    }
  };

  buyBuff.onclick = () => {
    if (money >= buffCost && !buffActive) {
      money -= buffCost;
      buffActive = true;
      buffTimer = 10;

      buffCost += 250;

      buffStatus.textContent = "Buff: ACTIVE (10s)";
      buyBuff.textContent = `Buy 2× Buff (Cost: ₿${buffCost})`;
      count.textContent = formatNumber(money);

      let buffInterval = setInterval(() => {
        buffTimer--;
        buffStatus.textContent = `Buff: ACTIVE (${buffTimer}s)`;

        if (buffTimer <= 0) {
          buffActive = false;
          buffStatus.textContent = "Buff: Inactive";
          clearInterval(buffInterval);
        }
      }, 1000);
    }
  };

  function flipCoin(guess) {
  const amount = parseInt(document.getElementById("coinAmount").value);
  if (isNaN(amount) || amount <= 0) {
    document.getElementById("coinResult").textContent = "Enter a valid amount";
    return;
  }
  if (amount > money) {
    document.getElementById("coinResult").textContent = "Insufficient funds";
    return;
  }
  const flip = Math.random() < 0.5 ? "heads" : "tails";

  if (guess === flip) {
    money += amount;
    document.getElementById("coinResult").textContent = `You guessed right! +₿${amount}`;
  } else {
    money -= amount;
    if (money < 0) money = 0;
    document.getElementById("coinResult").textContent = `Wrong guess! -₿${amount}`;
  }
  document.getElementById("count").textContent = money;
}

document.getElementById("headsBtn").onclick = () => flipCoin("heads");
document.getElementById("tailsBtn").onclick = () => flipCoin("tails");

  function startAutoMiner() {
  clearInterval(autoMinerLoop);

  // Apply speed buffs (pets + pickaxe)
  let boostedInterval = Math.max(50, autoMinerInterval - autoSpeedBoost * 100);

  autoMinerLoop = setInterval(() => {
    if (autoClickers > 0) {

      // Base auto‑miner income
      let gain = autoClickers * 5;

      // Add global buff (pets/pickaxes with buff type)
      gain += globalBuff;

      money += gain;
      count.textContent = formatNumber(money);
    }
  }, boostedInterval);
}

  // ---------- BIG CASE WITH NEW REWARDS ----------

openCaseBtn.onclick = () => {
  const cost = 10; // The cost of opening the case
  if (money < cost) {
    document.getElementById("caseResult").textContent = "Insufficient funds (₿10 needed)";
    setTimeout(() => {
      document.getElementById("caseResult").textContent = "Open a case to win a random prize!";
    }, 3000);
    return;
  }

  money -= cost;
  count.textContent = formatNumber(money);

  document.getElementById("casePopup").classList.remove("hidden");
  caseReward.textContent = "";
  spinner.textContent = "Spinning...";

  const allItems = [...titles, ...pets, ...pickaxeSkins, ...themes];

  let spinInterval; // Declare outside for proper clearing
  spinInterval = setInterval(() => {
    spinner.textContent = allItems[Math.floor(Math.random() * allItems.length)];
  }, 50);

  // Change spin speed at 400ms
  setTimeout(() => {
    clearInterval(spinInterval);
    spinInterval = setInterval(() => {
      spinner.textContent = allItems[Math.floor(Math.random() * allItems.length)];
    }, 100);
  }, 400);

  // Change spin speed at 800ms
  setTimeout(() => {
    clearInterval(spinInterval);
    spinInterval = setInterval(() => {
      spinner.textContent = allItems[Math.floor(Math.random() * allItems.length)];
    }, 150);
  }, 800);

  // Final reward after 1500ms total
  setTimeout(() => {
    clearInterval(spinInterval);

    const rewardType = getCaseRewardType();
    let text = "";

    if (rewardType === "title") {
      const item = titles[Math.floor(Math.random() * titles.length)];
      if (unlockedTitles.includes(item)) {
        text = `Duplicate Title: ${item} (+₿2500 refund)`;
        giveRefund();
      } else {
        unlockedTitles.push(item);
        text = `Unlocked Title: ${item}`;
      }
    }

    if (rewardType === "pet") {
      const item = pets[Math.floor(Math.random() * pets.length)];
      if (unlockedPets.includes(item)) {
        text = `Duplicate Pet: ${item} (+₿2500 refund)`;
        giveRefund();
      } else {
        unlockedPets.push(item);
        text = `Unlocked Pet: ${item}`;
      }
    }

    if (rewardType === "pickaxe") {
      const item = pickaxeSkins[Math.floor(Math.random() * pickaxeSkins.length)];
      if (unlockedPickaxes.includes(item)) {
        text = `Duplicate Pickaxe: ${item} (+₿2500 refund)`;
        giveRefund();
      } else {
        unlockedPickaxes.push(item);
        text = `Unlocked Pickaxe: ${item}`;
      }
    }

    if (rewardType === "theme") {
      const item = themes[Math.floor(Math.random() * themes.length)];
      if (unlockedThemes.includes(item)) {
        text = `Duplicate Theme: ${item} (+₿2500 refund)`;
        giveRefund();
      } else {
        unlockedThemes.push(item);
        text = `Unlocked Theme: ${item}`;
      }
    }

    if (rewardType === "coinRain") {
      text = "COIN RAIN EVENT!";
      startCoinRain();
    }

    spinner.textContent = "";
    caseReward.textContent = text;

    updateInventory();
    saveGame();

  function giveRefund() {
  money += 2500; // refund amount
  document.getElementById("count").textContent = money;
}


  }, 1500);
};

// Always active close button
document.getElementById("closeCaseBtn").onclick = () => {
  document.getElementById("casePopup").classList.add("hidden");
  spinner.textContent = "";
  caseReward.textContent = "";
};

  startAutoMiner();

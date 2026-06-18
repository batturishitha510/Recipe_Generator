// Recipe Generator - dynamic, real-time generation using HTML/CSS/JS
// No external APIs required. Beginner-friendly and well-commented.

// DOM elements
const ingredientsInput = document.getElementById('ingredients');
const generateBtn = document.getElementById('generateBtn');
const randomBtn = document.getElementById('randomBtn');
const clearBtn = document.getElementById('clearBtn');
const chipsContainer = document.getElementById('chips');
const loader = document.getElementById('loader');
const recipeEl = document.getElementById('recipe');
const recipeNameEl = document.getElementById('recipeName');
const cuisineEl = document.getElementById('cuisine');
const recipeIngredientsEl = document.getElementById('recipeIngredients');
const recipeStepsEl = document.getElementById('recipeSteps');
const saveBtn = document.getElementById('saveBtn');

// Keep track of ingredients as an array
let ingredients = [];

// Predefined suggestion map for extra pantry items and simple cuisine hints
const suggestions = {
  chicken: { extras: ['Salt','Pepper','Olive oil','Thyme'], cuisine: 'Comfort' },
  rice: { extras: ['Water','Salt','Butter'], cuisine: 'Asian' },
  tomato: { extras: ['Olive oil','Basil','Garlic'], cuisine: 'Italian' },
  garlic: { extras: ['Olive oil','Butter'], cuisine: 'Mediterranean' },
  pasta: { extras: ['Parmesan','Olive oil','Basil'], cuisine: 'Italian' },
  potato: { extras: ['Butter','Salt','Rosemary'], cuisine: 'Home-style' },
  egg: { extras: ['Salt','Pepper','Butter'], cuisine: 'Breakfast' },
  beef: { extras: ['Salt','Pepper','Onion'], cuisine: 'Hearty' }
};

// Utility: debounce function to avoid excessive updates while typing
function debounce(fn, wait){
  let t;
  return function(...args){ clearTimeout(t); t = setTimeout(()=>fn.apply(this,args), wait); };
}

// Parse input value into ingredients and update chips
function parseAndUpdate(text){
  const parts = text.split(',').map(s=>s.trim()).filter(Boolean);
  // merge unique (case-insensitive)
  const lower = parts.map(p => p.toLowerCase());
  ingredients = Array.from(new Set(lower)).map(s => capitalize(s));
  renderChips();
}

function capitalize(s){ return s.charAt(0).toUpperCase()+s.slice(1); }

function renderChips(){
  chipsContainer.innerHTML = '';
  ingredients.forEach((ing, i) =>{
    const d = document.createElement('div');
    d.className = 'chip';
    d.textContent = ing;
    // allow removing by clicking the chip
    d.title = 'Click to remove';
    d.addEventListener('click', ()=>{ ingredients.splice(i,1); ingredientsInput.value = ingredients.join(', '); renderChips(); generateLive(); });
    chipsContainer.appendChild(d);
  });
}

// Show loader for a short duration to indicate generation
function showLoader(){ loader.classList.remove('hidden'); }
function hideLoader(){ loader.classList.add('hidden'); }

// Generate a recipe object from current ingredients
function createRecipeFromIngredients(list){
  if(!list || list.length===0) return null;

  // Determine primary ingredient (first) and infer cuisine from suggestions
  const primary = list[0].toLowerCase();
  let cuisine = 'Fusion';
  let extras = new Set();

  list.forEach(li =>{
    const key = li.toLowerCase();
    if(suggestions[key]){
      cuisine = suggestions[key].cuisine || cuisine;
      suggestions[key].extras.forEach(e => extras.add(e));
    }
  });

  // Suggested pantry items if none found
  if(extras.size===0){ ['Salt','Pepper','Olive oil'].forEach(e=>extras.add(e)); }

  // Build ingredients list (user items capitalized + extras)
  const ingredientsList = [...new Set([...list.map(capitalize), ...Array.from(extras)])];

  // Build step-by-step instructions adaptively
  const steps = [];
  steps.push(`Prepare and wash the ingredients: ${list.map(capitalize).join(', ')}.`);

  // If contains protein (chicken, beef, egg), add protein-specific step
  if(list.some(li=>['chicken','beef','pork'].includes(li.toLowerCase()))){
    steps.push('Season the protein with salt and pepper. Sear in a hot pan until cooked through.');
  }

  // If contains rice/pasta/potato add starch step
  if(list.some(li=>['rice','pasta','potato'].includes(li.toLowerCase()))){
    steps.push('Cook the starch (rice/pasta/potato) according to package instructions until tender.');
  }

  // Veggies step
  if(list.some(li=>['tomato','onion','garlic','carrot','broccoli'].includes(li.toLowerCase()))){
    steps.push('Sauté the vegetables in olive oil until tender and aromatic.');
  }

  // Combine step
  steps.push('Combine all components, adjust seasoning with salt and pepper, and finish with a drizzle of olive oil or a squeeze of lemon.');
  steps.push('Serve warm and enjoy your meal!');

  // Craft a friendly recipe name
  const name = `${capitalize(primary)} ${cuisine} Bowl`;

  return { name, cuisine, ingredients: ingredientsList, steps };
}

// Render recipe to DOM
function renderRecipe(recipe){
  if(!recipe){ recipeEl.classList.add('hidden'); return; }
  recipeNameEl.textContent = recipe.name;
  cuisineEl.textContent = recipe.cuisine;
  recipeIngredientsEl.innerHTML = '';
  recipe.ingredients.forEach(i=>{ const li=document.createElement('li'); li.textContent = i; recipeIngredientsEl.appendChild(li); });
  recipeStepsEl.innerHTML = '';
  recipe.steps.forEach(s=>{ const li=document.createElement('li'); li.textContent = s; recipeStepsEl.appendChild(li); });
  recipeEl.classList.remove('hidden');
}

// Real-time generation: called after debounce when user types
const generateLive = debounce(()=>{
  showLoader();
  setTimeout(()=>{
    const r = createRecipeFromIngredients(ingredients.map(s=>s.toLowerCase()));
    renderRecipe(r);
    hideLoader();
  }, 450);
}, 600);

// Event handlers
ingredientsInput.addEventListener('input', (e)=>{ parseAndUpdate(e.target.value); generateLive(); });
generateBtn.addEventListener('click', ()=>{ generateLive(); });
randomBtn.addEventListener('click', ()=>{
  // Surprise with a random template mix
  const keys = Object.keys(suggestions);
  const pick = [];
  for(let i=0;i<3;i++) pick.push(capitalize(keys[Math.floor(Math.random()*keys.length)]));
  ingredients = Array.from(new Set(pick));
  ingredientsInput.value = ingredients.join(', ');
  renderChips();
  generateLive();
});
clearBtn.addEventListener('click', ()=>{ ingredients = []; ingredientsInput.value = ''; renderChips(); renderRecipe(null); });

// Save button (optional: saves to localStorage)
saveBtn.addEventListener('click', ()=>{
  const rname = recipeNameEl.textContent;
  if(!rname) return;
  const data = { title: rname, ingredients: Array.from(recipeIngredientsEl.querySelectorAll('li')).map(li=>li.textContent), steps: Array.from(recipeStepsEl.querySelectorAll('li')).map(li=>li.textContent), savedAt: new Date().toISOString() };
  const key = 'myRecipes_v1';
  const list = JSON.parse(localStorage.getItem(key) || '[]');
  list.unshift(data);
  localStorage.setItem(key, JSON.stringify(list));
  saveBtn.textContent = 'Saved ✓';
  setTimeout(()=> saveBtn.innerHTML = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M17 3H5a2 2 0 00-2 2v14l7-3 7 3V5a2 2 0 00-2-2z"/></svg>');
});

// Initialize with example ingredients
ingredients = ['Tomato','Garlic'];
ingredientsInput.value = ingredients.join(', ');
renderChips();
generateLive();

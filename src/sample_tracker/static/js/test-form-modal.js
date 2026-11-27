document.addEventListener("DOMContentLoaded", function() {
  // for conditional presence of entire form sections and conditions which end
  // the current section
  const form_collection_conditionals = document.querySelectorAll(".form-conditional")
  const form_collection_conditionals_json = Array.from(form_collection_conditionals, x => {
    try{return JSON.parse(x.dataset.condition)} catch {}
  })
  // for conditional visibilility of questions within a section
  const form_element_conditionals = document.querySelectorAll(".dynamic-form")
  form_element_conditionals.forEach(dyn_elem => {
    if (dyn_elem.dataset.condition !== undefined) {
      let conditional = JSON.parse(dyn_elem.dataset.condition)
      // hide elements based on changes in state of the elements that they reference
      // console.log(conditional.fact)
      let ref_elems = document.querySelectorAll("[name='" + conditional.fact.replaceAll("/", "-") + "']")
      // console.log(dyn_elem.name + " looks at: " + Array.from(ref_elems,x => x.id))
      ref_elems.forEach(ref_elem => ref_elem.addEventListener("change", (event) => {
        dynamic_hide(dyn_elem, event)
      }))
    }
  })
  const form_element_conditionals_json = Array.from(form_element_conditionals, x => {
    try{return JSON.parse(x.dataset.condition)} catch {}
  })

})

// define operators the can be present in open survey format form conditional
let ops = new Map()
ops.gt = (x,y) => x > y
ops.lt = (x,y) => x < y
ops.gte = (x,y) => x >= y
ops.lte = (x,y) => x <= y
ops.eq = (x,y) => x[0] === y
ops.in = (x,y) => new Set(x).isSubsetOf(new Set(y)) // y.includes(x[0])
ops.exists = (x,_) => x !== 'undefined' // undefined // ?
ops.true = (x,_) => x ?? false// !== 'undefined'

function dynamic_hide(dyn_elem, event) {
  // console.log(dyn_elem)
  let dyn_elem_json = JSON.parse(dyn_elem.dataset.condition)
  // console.log(dyn_elem_json)
  // console.log(parse_form_conditionals(dyn_elem_json))
  if (parse_form_conditionals(JSON.parse(dyn_elem.dataset.condition))){
    dyn_elem.parentElement.parentElement.hidden = false
  } else {
    dyn_elem.parentElement.parentElement.hidden = true
  }
}

function parse_form_conditionals(conditional) {
  let result = 'undefined'
  if (conditional.type == "condition") {
    // const fact = document.getElementById(conditional.fact.replaceAll("/", "-"))
    // console.log(conditional.fact)
    let fact = document.querySelectorAll("[name='" + conditional.fact.replaceAll("/", "-") + "']")
    if(fact.length === 1) {
      // console.log("scalar fact")
      if(fact[0].dataset.qtype == "Boolean"){
        fact = fact[0].checked
      } else {
        // string / numeric
        fact = fact[0].value
      }
    } else {
      // console.log("vector fact")
      // selectone selectmany
      // fact = Array.from(fact, x => x.checked)
      // console.log(Array.from(fact, x => x.value))
      // console.log(Array.from(fact, x => x.checked))
      fact = Array.from(fact, x => x.value)
        .filter((_, i) => Array.from(fact, x=> x.checked)[i])
      // if (fact.length === 1) {fact = fact[0]}
    }
    // console.log(fact)
    // console.log(fact + " " + conditional.operator + " " + conditional.compare?.value)
    result = ops[conditional.operator](fact, conditional.compare?.value ?? undefined)
    if(conditional.not ?? false){
      console.log("not")
      result = !result
    }
    // console.log(result)
    console.log(fact + " " + conditional.operator + " " + conditional.compare?.value + " = " + result + " not:" + conditional.not)
  } else if (conditional.type == "all") {
    console.log("all")
    // console.log('all items:', items.map(x => parse_form_conditionals(x)))
    result = Array.from(conditional.items, parse_form_conditionals).every(x => x === true)
  } else if (conditional.type == "any") {
    console.log("any")
    // console.log('any items:', items.map(x => parse_form_conditionals(x)))
    result = Array.from(conditional.items, parse_form_conditionals).some(x => x === true)
  }
  return result
}

// function parse_form_conditionals(conditional) {
//   let result = 'undefined'
//   if (conditional.type == "condition") {
//     // const fact = document.getElementById(conditional.fact.replaceAll("/", "-"))
//     // console.log(conditional.fact)
//     let fact = document.querySelectorAll("[name='" + conditional.fact.replaceAll("/", "-") + "']")
//     // console.log(fact + " " + conditional.operator + " " + conditional.compare?.value)
//     result = ops[conditional.operator](fact, conditional.compare?.value ?? undefined)
//     if(conditional.not ?? false){result = !result}
//   } else if (conditional.type == "all") {
//     let items = conditional.condition?.items ?? conditional.items
//     // console.log('all items:', items.map(x => parse_form_conditionals(x)))
//     result = Array.from(items, parse_form_conditionals).every(x => x === true)
//   } else if (conditional.type == "any") {
//     let items = conditional.condition?.items ?? conditional.items
//     // console.log('any items:', items.map(x => parse_form_conditionals(x)))
//     result = Array.from(items, parse_form_conditionals).some(x => x === true)
//   }
//   return result
// }

(() => {
  const modalEl   = document.getElementById('wizardModal');
  const steps     = [...modalEl.querySelectorAll('.wiz-step')];
  const backBtn   = modalEl.querySelector('.wiz-back');
  const nextBtn   = modalEl.querySelector('.wiz-next');
  const progress  = modalEl.querySelector('#wizProgress');
  const title     = modalEl.querySelector('#wizardTitle');
  let current     = 0;

  // const labels = ['Name', 'Email', 'Confirm'];
  const labels =  Array.from(document.querySelectorAll(".modal-label"), x => x.textContent)

  function render() {
    steps.forEach((s, i) => s.classList.toggle('d-none', i !== current));
    const pct = ((current + 1) / steps.length) * 100;
    progress.style.width = pct + '%';
    progress.setAttribute('aria-valuenow', current + 1);
    title.textContent = `Setup Wizard – ${labels[current]}`;
    backBtn.disabled = current === 0;
    nextBtn.textContent = current === steps.length - 1 ? 'Submit' : 'Next';
  }

  nextBtn.addEventListener('click', () => {
    if (current === steps.length - 1) {
      // "Submit" – do your work here, then close
      bootstrap.Modal.getInstance(modalEl).hide();
      return;
    }
    current++;
    render();
  });

  backBtn.addEventListener('click', () => {
    current = Math.max(0, current - 1);
    render();
  });

  // Reset to step 1 every time the modal is re-opened
  modalEl.addEventListener('hidden.bs.modal', () => {
    current = 0;
    render();
    modalEl.querySelector('form')?.reset();
  });

  // Initial render
  render();
})();

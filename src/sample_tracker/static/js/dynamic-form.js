document.addEventListener("DOMContentLoaded", function() {
  // for conditional presence of entire form sections and conditions which end
  // the current section
  // get all facts - listen to changes on all, show state collection conditional
  // use variants to change description contents?

  // for each collection conditional
  // get all elements the state of which effects the conditional
  // listen to them evaluating the conditonal on change and if it changes set the message
  document.querySelectorAll(".form-conditional").forEach(form_col_cond => {
    let conditional = JSON.parse(form_col_cond.dataset.condition ?? undefined)
    let elems_to_watch = fact_elems_to_watch(conditional)
    elems_to_watch.forEach(fact_elem => {
      // console.log(fact_elem)
      fact_elem.addEventListener("change", (event) => {
        let collection_status = parse_form_conditionals(conditional)
        // console.log(collection_status)
        form_col_cond.dataset.conditional_result = collection_status
        if(collection_status) {
          // handling not 'message' values !!
          // console.log(form_col_cond.dataset.messagetrue)
          form_col_cond.textContent = form_col_cond.dataset.messagetrue ?? undefined
          form_col_cond.classList.replace("alert-info", "alert-warning")
          form_col_cond.hidden = false
        } else {
          // console.log(form_col_cond.dataset.messagefalse)
          form_col_cond.textContent = form_col_cond.dataset.messagefalse ?? undefined
          form_col_cond.classList.replace("alert-warning", "alert-info")
          // form_col_cond.hidden = false
        }
      })
    })
  })
  
  // for conditional visibilility of questions within a section
  const form_element_conditionals = document.querySelectorAll(".dynamic-form")
  form_element_conditionals.forEach(dyn_elem => {
    if (dyn_elem.dataset.condition !== undefined) {
      let conditional = JSON.parse(dyn_elem.dataset.condition)
      // hide elements based on changes in state of the elements that they reference
      // console.log(conditional.fact)
      let ref_elems = document.querySelectorAll("[name='" + conditional.fact.replaceAll("/", "_") + "']")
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

// TODO handle clearing state from elements that are re-hidden it someone
// changes an answer on a question that reveals a conditional question
// TODO handle required elements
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
    let fact = document.querySelectorAll("[name='" + conditional.fact.replaceAll("/", "_") + "']")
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
      // console.log("not")
      result = !result
    }
    // console.log(result)
    // console.log(fact + " " + conditional.operator + " " + conditional.compare?.value + " = " + result + " not:" + conditional.not)
  } else if (conditional.type == "all") {
    // console.log("all")
    // console.log('all items:', items.map(x => parse_form_conditionals(x)))
    result = Array.from(conditional.items, parse_form_conditionals).every(x => x === true)
  } else if (conditional.type == "any") {
    // console.log("any")
    // console.log('any items:', items.map(x => parse_form_conditionals(x)))
    result = Array.from(conditional.items, parse_form_conditionals).some(x => x === true)
  }
  return result
}

function fact_elems_to_watch(conditional, elems = new Set()) {
  if (conditional.type === "condition") {
    document.querySelectorAll(`[name='${conditional.fact.replaceAll("/", "_")}']`)
      .forEach(el => elems.add(el));
  } else {
    conditional.items.forEach(item => fact_elems_to_watch(item, elems));
  }
  return elems;
}

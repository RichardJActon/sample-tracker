function modal_wizard(submit_func) {
  const modalEl   = document.getElementById('wizardModal');
  const steps     = [...modalEl.querySelectorAll('.wiz-step')];
  const backBtn   = modalEl.querySelector('.wiz-back');
  const nextBtn   = modalEl.querySelector('.wiz-next');
  const progress  = modalEl.querySelector('#wizProgress');
  const title     = modalEl.querySelector('#wizardTitle');
  let current     = 0;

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
      
      // !! A submit form function must be defined in the page importing this!!
      // submit_form()
      submit_func()
      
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
}

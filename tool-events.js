function toolAction(name, ...args) {
  return JSON.stringify([name, ...args])
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function bindToolActions(actions) {
  for (const type of ['click', 'change', 'input', 'mousedown']) {
    const attribute = 'data-on-' + type;
    document.addEventListener(type, event => {
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest('[' + attribute + ']');
      if (!control) return;
      const editor = control.closest('[contenteditable="true"]');
      if (editor && editor !== control) return;
      const value = control.getAttribute(attribute);
      let name = value;
      let args = [];
      if (value.startsWith('[')) {
        try {
          [name, ...args] = JSON.parse(value);
        } catch {
          return;
        }
      }
      if (Object.hasOwn(actions, name)) actions[name](event, control, args);
    });
  }
}

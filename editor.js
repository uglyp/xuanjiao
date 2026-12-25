function setupEditor(dialog,apply) {
  const form = dialog.querySelector('form');
  const name = form.elements.namedItem('name');
  const age = form.elements.namedItem('age');
  const wish = form.elements.namedItem('wish');
  const copy = byId('copy-link');
  const status = byId('copy-status');
  const link = byId('card-url');
  const online = ['http:','https:'].includes(location.protocol);
  wish.placeholder = defaults.wish;
  if (!online) {
    copy.hidden = true;
    byId('editor-hint').textContent = '离线修改仅在本次打开时生效，可留影保存。';
  }

  const draft = () => readDedication(new FormData(form));
  let revision = 0;
  function preview() {
    revision++;
    status.textContent = '';
    link.hidden = true;
    const length = characterCount(wish.value.trim());
    byId('wish-count').textContent = length + ' / ' + wishLimit;
    name.setCustomValidity(name.value.trim() ? '' : '请填写收信人的名字');
    age.setCustomValidity(validAge(age.value.trim()) ? '' : '年龄应为 1 到 999 的整数');
    wish.setCustomValidity(length<=wishLimit ? '' : '祝福语最多写 ' + wishLimit + ' 个字');
    const card = draft();
    byId('preview-message').textContent = birthdayGreeting(card);
  }

  byId('customize').addEventListener('click',()=>{
    name.value = dedication.name;
    age.value = dedication.age;
    wish.value = dedication.wish;
    preview();
    openDialog(dialog);
  });
  form.addEventListener('input',preview);
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const card = draft();
    if (online) history.replaceState(history.state,'',cardLink(card));
    dialog.close();
    apply(card);
  });
  copy.addEventListener('click',async ()=>{
    if (!form.reportValidity()) return;
    const url = cardLink(draft());
    const version = revision;
    try {
      await navigator.clipboard.writeText(url);
      if (version===revision) status.textContent = '贺卡链接已复制';
    } catch {
      if (version!==revision || !dialog.open) return;
      status.textContent = '请手动复制下方链接';
      link.value = url;
      link.hidden = false;
      link.focus();
      link.select();
    }
  });
}

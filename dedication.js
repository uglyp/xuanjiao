const birthdayParams = new URLSearchParams(window.location.search);
const requestedAge = birthdayParams.get('age')?.trim();
const dedication = {
  name: birthdayParams.get('name')?.trim() || '轩',
  age: /^\d{1,3}$/.test(requestedAge) && Number(requestedAge) > 0 ? Number(requestedAge) : 18,
  wish: '愿你平安健康，事事顺心',
  letter: [
    '新的一岁，希望你有更多时间做喜欢的事，去想去的地方，和家人朋友常常见面。',
    '祝你每天都能睡个好觉，吃顿好饭，遇到几件让你开心的小事。',
    '也祝你今天许下的愿望，都能一一实现。'
  ]
};

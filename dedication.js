const defaults = {
  name: '轩',
  age: 18,
  wish: '愿你平安健康，事事顺心',
  letter: [
    '新的一岁，希望你有更多时间做喜欢的事，去想去的地方，和家人朋友常常见面。',
    '祝你每天都能睡个好觉，吃顿好饭，遇到几件让你开心的小事。',
    '也祝你今天许下的愿望，都能一一实现。'
  ]
};

const wishLimit = 18;
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh') : null;
function characterCount(text) {
  return Array.from(segmenter ? segmenter.segment(text) : text).length;
}

function validAge(text) {
  return /^\d{1,3}$/.test(text) && Number(text) > 0;
}

function readDedication(params) {
  const age = params.get('age')?.trim();
  const wish = params.get('wish')?.trim();
  return {
    name: params.get('name')?.trim() || defaults.name,
    age: validAge(age) ? Number(age) : defaults.age,
    wish: wish && characterCount(wish)<=wishLimit ? wish : defaults.wish
  };
}

function birthdayGreeting({name,age}) {
  return `${name}，${age}岁生日快乐！`;
}

function cardLink(card) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('name',card.name);
  url.searchParams.set('age',card.age);
  if (card.wish!==defaults.wish) url.searchParams.set('wish',card.wish);
  return url.href;
}

let dedication = readDedication(new URLSearchParams(location.search));

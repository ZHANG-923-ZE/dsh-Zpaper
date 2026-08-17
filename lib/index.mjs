// dsh-Zpaper host half：空 apply，行为全在 client（CSS 注入）。
// cordis loader 要求导出函数或带 apply 方法的对象。
export const name = 'dsh-Zpaper';

export function apply(ctx) {
  // 无 host 行为：样式由 client half 在加载时注入。
}

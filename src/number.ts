const formatter = new Intl.NumberFormat('fa-IR', {maximumFractionDigits: 2});
export const formatNumber = (value: number) => formatter.format(value).replaceAll('٫', '.');

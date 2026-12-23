/**
 * Os gráficos do app (ApexCharts), com a fonte e as cores do design system em window.Apex: as opções que valem para
 * todo gráfico, que cada um completa com as suas. O ApexCharts só é baixado quando um gráfico aparece na tela.
 *
 *   <Chart type="bar" :height="160" :options="{ xaxis: { categories } }" :series="[{ name: 'Área', data }]" />
 */
import { defineAsyncComponent } from 'vue';

import colors from '@/assets/scss/colors.module.scss';

window.Apex = {
  chart: { fontFamily: colors.fontFamily, foreColor: colors.textSecondary, toolbar: { show: false } },
  grid: { borderColor: colors.divider },
  states: { hover: { filter: { type: 'none' } }, active: { filter: { type: 'none' } } }
};

export const Chart = defineAsyncComponent(() => import('vue3-apexcharts'));

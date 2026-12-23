<template>
  <Chart type="line" :height="320" :options="options" :series="series" />
</template>

<script>
/**
 * O gráfico da evolução: peso e IMC em linha (eixos à esquerda) e a dose da caneta em degraus (eixo à direita),
 * com a marca no tooltip. A tabela de lançamentos traz os mesmos números: o gráfico nunca é a única fonte.
 */
import colors from '@/assets/scss/colors.module.scss';
import { byDate, chartSeries } from '@/evolution';
import { formatDecimal, formatDoses } from '@/format';
import { Chart } from '@/plugins/charts';

export default {
  components: { Chart },
  props: {
    followUps: { type: Array, required: true },
    animate: { type: Boolean, default: true }
  },
  computed: {
    series() {
      return chartSeries(this.followUps);
    },
    options() {
      const ordered = byDate(this.followUps);
      const count = this.series.length;  // 2 sem nenhuma dose: o eixo e a cor da dose saem junto
      // No celular os títulos dos eixos e os números do IMC saem (a legenda, o tooltip e a tabela dizem o mesmo):
      // com três eixos, sobrava um quarto da largura para as linhas.
      const yaxes = (narrow) => {
        const axis = (title, digits, extra = {}) => ({
          title: { text: narrow ? '' : title },
          labels: { formatter: (value) => formatDecimal(value, digits) },
          seriesName: title, ...extra
        });
        return [
          axis('Peso (kg)', 1),
          axis('IMC', 1, { show: !narrow }),
          axis('Dose (mg)', 2, { opposite: true, min: 0 })
        ].slice(0, count);
      };
      return {
        chart: { animations: { enabled: this.animate }, zoom: { enabled: false } },
        colors: [colors.seriesWeight, colors.seriesBmi, colors.seriesDose].slice(0, count),
        stroke: { curve: ['straight', 'straight', 'stepline'].slice(0, count), width: 3 },
        markers: { size: 5 },
        legend: { position: 'top' },
        xaxis: { type: 'datetime', labels: { datetimeUTC: true, format: 'dd/MM/yy' } },
        yaxis: yaxes(false),
        responsive: [{ breakpoint: parseInt(colors.breakpointMobile, 10), options: { yaxis: yaxes(true) } }],
        tooltip: {
          shared: true,
          x: { format: 'dd/MM/yyyy' },
          y: {
            formatter: (value, { seriesIndex, dataPointIndex }) => {
              if (value === null || value === undefined) return 'sem caneta';
              if (seriesIndex !== 2) return formatDecimal(value, 1);
              return `${formatDoses([value])} · ${ordered[dataPointIndex].penBrand}`;
            }
          }
        }
      };
    }
  }
};
</script>

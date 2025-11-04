import { Component, AfterViewInit, Input } from '@angular/core';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-note-chart',
  standalone: true,
  template: `
<div class="card shadow-sm rounded-4 border-0">
  <div class="card-header bg-white border-0 py-2">
    <h6 class="card-title mb-0">{{ title }}</h6>
  </div>
  <div class="card-body p-3">
    <canvas id="noteChart" class="w-100" style="height: 300px;"></canvas>
  </div>
</div>
  `
})
export class NoteChartComponent implements AfterViewInit {
  @Input() data: number[] = [];
  @Input() labels: string[] = [];
  @Input() title!: string;

  ngAfterViewInit(): void {
    const ctx = document.getElementById('noteChart') as HTMLCanvasElement;
    const numItems = this.labels.length;
    const baseColors = [
      'rgba(99, 102, 241, 0.7)', 'rgba(59, 130, 246, 0.7)', 'rgba(16, 185, 129, 0.7)',
      'rgba(234, 179, 8, 0.7)', 'rgba(239, 68, 68, 0.7)', 'rgba(139, 92, 246, 0.7)',
      'rgba(236, 72, 153, 0.7)'
    ];
    const borderColors = baseColors.map(color => color.replace('0.7', '1'));

    // Générer des couleurs supplémentaires si nécessaire
    const generateColor = (index: number) => {
      const r = (Math.sin(index * 0.3) * 127 + 128) | 0;
      const g = (Math.sin(index * 0.5) * 127 + 128) | 0;
      const b = (Math.cos(index * 0.7) * 127 + 128) | 0;
      return `rgba(${r}, ${g}, ${b}, 0.7)`;
    };

    const backgroundColors = [...baseColors];
    const extendedBorderColors = [...borderColors];
    for (let i = baseColors.length; i < numItems; i++) {
      backgroundColors.push(generateColor(i));
      extendedBorderColors.push(generateColor(i).replace('0.7', '1'));
    }

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.labels,
        datasets: [
          {
            label: 'Fréquence des notes',
            data: this.data,
            backgroundColor: backgroundColors.slice(0, numItems),
            borderColor: extendedBorderColors.slice(0, numItems),
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, ticks: { stepSize: 5 } } },
        plugins: { legend: { display: false } },
      },
    });
  }
}
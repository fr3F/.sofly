import { Component, Input, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartType } from 'chart.js';
import { ChartService, ChartData } from './chart.service';

@Component({
    selector: 'app-chart-card',
    templateUrl: './chart-card.component.html',
    standalone: true,
    imports: [CommonModule],
})
export class ChartCardComponent implements AfterViewInit {
    @Input() type: ChartType = 'line';
    @Input() title!: string;
    @Input() userId!: number; // Nouveau: ID de l'utilisateur

    @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

    private chart!: Chart;
    viewMode: 'day' | 'month' | 'year' = 'day';

    constructor(private chartService: ChartService) { }

    ngAfterViewInit() {
        if (!this.userId) {
            console.error('userId est requis pour ChartCardComponent');
            return;
        }
        this.fetchDataAndRender();
    }

    changeView(mode: 'day' | 'month' | 'year') {
        if (this.viewMode === mode) return;
        this.viewMode = mode;
        this.fetchDataAndRender();
    }

    private fetchDataAndRender() {
        this.chartService.getFilesCount(this.viewMode, this.userId).subscribe({
            next: (data: ChartData) => this.renderChart(data),
            error: err => console.error('Erreur API Chart:', err)
        });
    }

    private renderChart(chartData: ChartData) {
        const ctx = this.chartCanvas?.nativeElement.getContext('2d');
        if (!ctx) return;

        // Détruire l'ancien chart si existant
        if (this.chart) {
            this.chart.destroy();
            this.chart = undefined as any;
        }

        this.chart = new Chart(ctx, {
            type: this.type,
            data: {
                labels: chartData.labels,
                datasets: [
                    {
                        label: `Fichiers (${this.viewMode})`,
                        data: chartData.data,
                        backgroundColor: 'rgba(79,70,229,0.1)',
                        borderColor: 'rgba(79,70,229,1)',
                        borderWidth: 1.5,
                        tension: 0.3,
                        fill: true,
                    },
                ],
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (context) => ` ${chartData.labels[context.dataIndex]} → ${chartData.data[context.dataIndex]}`
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            autoSkip: false,
                            maxRotation: 60,
                            minRotation: 45,
                            font: { size: 10 }
                        }
                    },
                    y: { beginAtZero: true },
                },
            },
        });
    }
}
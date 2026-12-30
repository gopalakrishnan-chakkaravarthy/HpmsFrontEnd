import { Component, OnInit } from '@angular/core';
import { ExcelService } from '@shared/services/excel.service';
import { SnackBarService } from '@shared/services/snack.bar.service';
import { BaseFields } from 'app-hpms/commons/base-fields.model';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LaboratoryReportService } from '../services/laboratory-report.service';
import { PeriodicReport } from 'app-hpms/commons/model/periodic-report.model';

@Component({
  selector: 'hpms-laboratort-periodic-report',
  templateUrl: './laboratort-periodic-report.component.html',
  styleUrls: ['./laboratort-periodic-report.component.scss'],
  providers: [LaboratoryReportService]
})
export class LaboratortPeriodicReportComponent extends BaseFields implements OnInit {
  startDate: string;
  endDate: string;
  gridData: PeriodicReport[];
  constructor(
    private laboratoryReportService: LaboratoryReportService,
    private excelService: ExcelService,
    private snackBarService: SnackBarService
  ) {
    super();
  }

  ngOnInit(): void {
    this.loadColumnConfig().subscribe(columns => {
      this.columnDefinition = columns;
    });
  }
  searchClick() {
    this.gridData = [];
    this.loadGrid().subscribe();
  }
  exportToExcel() {
    if (this.columnDefinition?.length > 0 && this.gridData?.length > 0) {
      const title = this.endDate
        ? `Laboratory Report from ${this.startDate} to ${this.endDate}`
        : this.startDate
          ? `Laboratory Report from ${this.startDate}`
          : 'Laboratory Report';
      const excelConfig = this.laboratoryReportService.getExcelConfig(this.columnDefinition, this.gridData, title);
      this.excelService.generateExcel(excelConfig);
    } else {
      this.snackBarService.errorNotification('No Data', 'There is no records to export.');
    }
  }
  startDateChange($event) {
    this.startDate = $event;
  }
  endDateChange($event) {
    this.endDate = $event;
  }
  private loadGrid() {
    if (!this.startDate) {
      return of([]);
    }
    return this.laboratoryReportService.getPeriodicReport(this.startDate, this.endDate).pipe(
      tap(response => {
        this.gridData = response;
      })
    );
  }
  private loadColumnConfig() {
    return this.laboratoryReportService.getGridSettings();
  }
}

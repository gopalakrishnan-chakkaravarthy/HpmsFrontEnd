import { Injectable } from '@angular/core';
import { GridColumns } from '@shared/custom-controls/model/GridColumns';
import { ExcelConfig } from '@shared/models/excel.config.model';
import { BaseService } from '@shared/services/base.service';
import { SnackBarService } from '@shared/services/snack.bar.service';
import { PeriodicReport } from 'app-hpms/commons/model/periodic-report.model';
import { ReportRequest } from 'app-hpms/commons/model/report-request.model';
import { ApiUrl } from 'app-hpms/constants/api.url.constant';
import { QueryFilterAttribute } from 'app-hpms/constants/App.Enums';
import { GlobalMessageConstants } from 'app-hpms/constants/global-message-constants';
import { of } from 'rxjs';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable()
export class LaboratoryReportService {
  constructor(private baseService: BaseService, private snackBarService: SnackBarService) {}
  getReportsByTestName(testName: string): Observable<PeriodicReport[]> {
    const reportRequest: ReportRequest = {
      queryFilterAttribute1: QueryFilterAttribute.testId,
      value1: testName
    };
    return this.getReports(reportRequest);
  }
  getPeriodicReport(startDate: string, endDate: string): Observable<PeriodicReport[]> {
    const reportRequest: ReportRequest = {
      queryFilterAttribute1: QueryFilterAttribute.createdDate,
      value1: startDate,
      queryFilterAttribute2: QueryFilterAttribute.createdDate,
      hasTwoFilters: Boolean(endDate),
      value2: endDate ? endDate : null
    };
    return this.getReports(reportRequest);
  }
  getGridSettings(): Observable<any> {
    return this.baseService.getJson<any>(ApiUrl.reportGridSettings).pipe(
      map(response => {
        return response && response?.reportGrid ? response?.reportGrid : [];
      }),
      catchError(err => {
        return of([]);
      })
    );
  }
  getExcelConfig(columns: GridColumns[], data: PeriodicReport[], title = ''): ExcelConfig {
    const excelConfig: ExcelConfig = <ExcelConfig>{};
    const displayHeaders = columns.map(a => a.displayName);
    const headerKeys = columns.map(a => a.name);
    const excelRows = [];
    data.forEach(item => {
      const excelData = [];
      headerKeys.forEach(hdr => {
        excelData.push(item[hdr]);
      });
      excelRows.push(excelData);
    });
    excelConfig.header = displayHeaders;
    excelConfig.data = excelRows;
    excelConfig.title = [title || 'View List of Medical Tests'];
    excelConfig.fileNameWithoutExtension = 'Medical Tests';
    excelConfig.sheetName = 'Sheet Medical Report';
    return excelConfig;
  }

  private getReports(reportRequest: ReportRequest): Observable<PeriodicReport[]> {
    const id = '';
    const url = ApiUrl.Reports.LaboratoryReport.GetReports;
    return this.baseService.post(url, reportRequest).pipe(
      catchError(err => {
        this.snackBarService.errorNotification('No Data', GlobalMessageConstants.message.error.noItemsFetchError);

        return of([]);
      })
    );
  }
}

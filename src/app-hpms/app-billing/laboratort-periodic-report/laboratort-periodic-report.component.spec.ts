import { of } from 'rxjs';
import { GridColumns } from '@shared/custom-controls/model/GridColumns';
import { PeriodicReport } from 'app-hpms/commons/model/periodic-report.model';
import { LaboratortPeriodicReportComponent } from './laboratort-periodic-report.component';
import { LaboratoryReportService } from '../services/laboratory-report.service';

describe('LaboratortPeriodicReportComponent', () => {
  let component: LaboratortPeriodicReportComponent;
  let realService: LaboratoryReportService;
  let laboratoryReportServiceSpy: jasmine.SpyObj<LaboratoryReportService>;
  let excelServiceSpy: { generateExcel: jasmine.Spy };
  let snackBarServiceSpy: { errorNotification: jasmine.Spy };

  const sampleColumns: GridColumns[] = [
    { name: 'vendorName', displayName: 'Vendor Name', disableSorting: false } as GridColumns,
    { name: 'name', displayName: 'Name', disableSorting: false } as GridColumns,
    { name: 'price', displayName: 'Price', disableSorting: false } as GridColumns
  ];

  const sampleRows: PeriodicReport[] = [
    { vendorName: 'LabCorp', name: 'CBC', price: 250 } as PeriodicReport
  ];

  beforeEach(() => {
    realService = new LaboratoryReportService({} as any, {} as any);
    laboratoryReportServiceSpy = jasmine.createSpyObj<LaboratoryReportService>('LaboratoryReportService', [
      'getGridSettings',
      'getPeriodicReport',
      'getExcelConfig'
    ]);
    laboratoryReportServiceSpy.getGridSettings.and.returnValue(of(sampleColumns));
    laboratoryReportServiceSpy.getPeriodicReport.and.returnValue(of(sampleRows));
    laboratoryReportServiceSpy.getExcelConfig.and.callFake((cols, data, title?) =>
      realService.getExcelConfig(cols, data, title)
    );

    excelServiceSpy = { generateExcel: jasmine.createSpy('generateExcel') };
    snackBarServiceSpy = { errorNotification: jasmine.createSpy('errorNotification') };

    component = new LaboratortPeriodicReportComponent(
      laboratoryReportServiceSpy,
      excelServiceSpy as any,
      snackBarServiceSpy as any
    );
  });

  it('should create and load column definitions on init', () => {
    expect(component).toBeTruthy();
    component.ngOnInit();
    expect(component.columnDefinition).toEqual(sampleColumns);
  });

  it('should export laboratory periodic report to Excel when columns and data are present', () => {
    component.ngOnInit();
    component.startDateChange('2025-01-01');
    component.endDateChange('2025-01-31');
    component.searchClick();

    component.exportToExcel();

    expect(laboratoryReportServiceSpy.getExcelConfig).toHaveBeenCalledWith(
      sampleColumns,
      sampleRows,
      'Laboratory Report from 2025-01-01 to 2025-01-31'
    );
    expect(excelServiceSpy.generateExcel).toHaveBeenCalledTimes(1);
    const config = excelServiceSpy.generateExcel.calls.mostRecent().args[0];
    expect(config.header).toEqual(['Vendor Name', 'Name', 'Price']);
    expect(config.data).toEqual([['LabCorp', 'CBC', 250]]);
    expect(config.title).toEqual(['Laboratory Report from 2025-01-01 to 2025-01-31']);
    expect(config.fileNameWithoutExtension).toBe('Medical Tests');
  });

  it('should omit endDate from title when endDate is not set', () => {
    component.ngOnInit();
    component.startDateChange('2025-01-01');
    component.searchClick();

    component.exportToExcel();

    expect(laboratoryReportServiceSpy.getExcelConfig).toHaveBeenCalledWith(
      sampleColumns,
      sampleRows,
      'Laboratory Report from 2025-01-01'
    );
    expect(excelServiceSpy.generateExcel).toHaveBeenCalledTimes(1);
  });

  it('should preserve default title in LaboratoryReportService.getExcelConfig when title is omitted', () => {
    const config = realService.getExcelConfig(sampleColumns, sampleRows);
    expect(config.title).toEqual(['View List of Medical Tests']);
    expect(config.fileNameWithoutExtension).toBe('Medical Tests');
    expect(config.sheetName).toBe('Sheet Medical Report');
  });

  it('should notify and not generate Excel when gridData is empty', () => {
    component.ngOnInit();
    component.gridData = [];

    component.exportToExcel();

    expect(excelServiceSpy.generateExcel).not.toHaveBeenCalled();
    expect(snackBarServiceSpy.errorNotification).toHaveBeenCalledWith('No Data', 'There is no records to export.');
  });
});

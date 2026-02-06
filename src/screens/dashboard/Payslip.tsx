import i18next from '../../assets/i18n/i18n';
import {CustomIconButton} from '../../components/buttons/CustomButton';
import * as FileSystem from 'react-native-fs';
import RNFS from 'react-native-fs';
import RNHTMLtoPDF from 'react-native-html-to-pdf';
import LeftArrowIcon from '../../assets/svg/left-arrow.svg';
import Share from 'react-native-share';
import {t} from 'i18next';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  I18nManager,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {usePayslip} from '../../services/EmployeeService';
import appConfg from '../../../config';
import {RootTabScreenProps} from '../../types';

const isArabic = i18next.language === 'ar';

const styles = StyleSheet.create({
  container: {alignItems: isArabic ? 'flex-end' : ''},
  headerContainer: {
    flexDirection: 'row',
    width: '100%',
    padding: 10,
    marginTop: 30,
    justifyContent: 'space-between',
  },
  screenTitle: {
    fontFamily: 'poppins-reg',
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginStart: 10,
  },
  backIcon: {
    alignSelf: 'center',
    transform: [{rotateY: I18nManager.isRTL ? '180deg' : '0deg'}],
  },
  cardContainer: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#EEF2FA',
    borderRadius: 10,
    marginTop: 1,
    padding: 15,
    width: '48%',
    marginBottom: 10,
    height: 110,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boldBlackText: {
    fontWeight: 'bold',
    fontFamily: 'poppins-reg',
    fontSize: 20,
    lineHeight: 24,
  },
  companyName: {
    fontWeight: '300',
    fontFamily: 'poppins-reg',
    fontSize: 16,
    marginTop: 20,
    marginBottom: 5,
  },
  info_logo: {
    backgroundColor: '#FFFFFF',
    width: 70,
    height: 70,
    borderRadius: 50,
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 5,
    padding: 2,
    marginHorizontal: 5,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    paddingVertical: 10,
  },
  tableHeaderText: {
    flex: 1,
    fontWeight: 'bold',
    color: '#000',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  tableCell: {
    flex: 1,
    color: '#000',
    textAlign: 'center',
    fontSize: 13,
  },
  totalRow: {
    backgroundColor: '#f9f9f9',
    fontWeight: 'bold',
    fontSize: 13,
  },
  buttonstyle: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    elevation: 3,
    marginTop: 10,
    marginBottom: 20,
    marginHorizontal: '20%',
    backgroundColor: '#4AB74B',
  },
});

export default function Payslip({
  navigation,
  route,
}: RootTabScreenProps<'Payslip'>) {
  const {id}: any = route.params;
  const {data: payslipData, isFetching, isSuccess} = usePayslip(id);
  const dateObject = new Date(
    payslipData?.periodZZZSummaryDTO?.period?.periodStart,
  );
  const month = dateObject.toLocaleString('en-US', {month: 'long'});
  const year = dateObject.getFullYear();

  console.log(payslipData, 'payslipdata');

  // BonusIncentive
  const keysToIncludeBonusIncentive = [
    'Flat Taxable Bonus',
    'Taxable Bonus',
    'Taxable Incentive',
    'Taxable Commissions',
  ];
  const totalBonusIncentive =
    payslipData?.periodResults
      .filter(item =>
        keysToIncludeBonusIncentive.includes(
          item.periodValue.periodParameter?.name,
        ),
      )
      .reduce((sum, item) => sum + (item.result || 0), 0) || 0;

  // Overtime
  const keysToIncludeOvertime = [
    'Overtime 100%',
    'Overtime 135%',
    'Overtime 170%',
    'Overtime 200%',
  ];

  const totalOvertime =
    payslipData?.periodResults
      .filter(item =>
        keysToIncludeOvertime.includes(item.periodValue.periodParameter?.name),
      )
      .reduce((sum, item) => sum + (item.result || 0), 0) || 0;

  // allowance
  const keysToIncludeAllowance = [
    'Meal Allowance',
    'Phone Allowance',
    'Travel Allowance',
    'IT Allowance',
    'Other Allowances',
  ];

  const totalAllowance =
    payslipData?.periodResults
      .filter(item =>
        keysToIncludeAllowance.includes(item.periodValue.periodParameter?.name),
      )
      .reduce((sum, item) => sum + (item.result || 0), 0) || 0;

  // NonTaxableAllowances
  const keysToIncludeNonTaxableAllowances = ['Non-Taxable Allowance'];

  const totalNonTaxableAllowances =
    payslipData?.periodResults
      .filter((item: {periodValue: {periodParameter: {name: string}}}) =>
        keysToIncludeNonTaxableAllowances.includes(
          item.periodValue.periodParameter?.name,
        ),
      )
      .reduce((sum: any, item: {result: any}) => sum + (item.result || 0), 0) ||
    0;
  // Loans
  const keysToIncludeLoan = ['Loans'];

  const totalLoan = payslipData?.periodResults
    .filter((item: {periodValue: {periodParameter: {name: string}}}) =>
      keysToIncludeLoan.includes(item.periodValue.periodParameter?.name),
    )
    .reduce((sum: any, item: {result: any}) => sum + (item.result || 0), 0);
  // Non TaxableDeductions
  const keysToIncludeNonTaxableDeductions = [
    'Non-Taxable Penalty',
    'Non-Taxable Deduction',
  ];

  const totalNonTaxableDeductions = payslipData?.periodResults
    .filter((item: {periodValue: {periodParameter: {name: string}}}) =>
      keysToIncludeNonTaxableDeductions.includes(
        item.periodValue.periodParameter?.name,
      ),
    )
    .reduce((sum: any, item: {result: any}) => sum + (item.result || 0), 0);

  const keysToIncludePenalties = ['Taxable Penalty', 'Taxable Deduction'];

  const totalPenalties = payslipData?.periodResults
    .filter((item: {periodValue: {periodParameter: {name: string}}}) =>
      keysToIncludePenalties.includes(item.periodValue.periodParameter?.name),
    )
    .reduce((sum: any, item: {result: any}) => sum + (item.result || 0), 0);
  const penalizedMoney = parseFloat(
    payslipData?.periodZZZSummaryDTO?.penalizedMoney || '0',
  );
  const totalPenaltiesAmount = totalPenalties + penalizedMoney;

  const basicSalary = parseFloat(
    payslipData?.periodZZZSummaryDTO?.basicSalary || '0',
  );

  const calculatedTotalEarnings =
    basicSalary +
    totalBonusIncentive +
    totalOvertime +
    totalAllowance +
    totalNonTaxableAllowances;

  const earnings = [
    {
      id: 1,
      label: t<string>('profile.BasicSalary'),
      amount:
        payslipData?.periodZZZSummaryDTO?.basicSalary?.toLocaleString() ||
        '0.00',
    },
    {
      id: 2,
      label: t<string>('profile.BonusIncentive'),
      amount: totalBonusIncentive?.toLocaleString() || '0.00',
    },
    {
      id: 3,
      label: t<string>('profile.Overtime'),
      amount: totalOvertime?.toLocaleString() || '0.00',
    },
    {
      id: 4,
      label: t<string>('profile.Allowance'),
      amount: totalAllowance?.toLocaleString() || '0.00',
    },
    {
      id: 5,
      label: t<string>('profile.NonTaxableAllowances'),
      amount: totalNonTaxableAllowances?.toLocaleString() || '0.00',
    },
    {id: 6, label: '', amount: ''},
    {id: 7, label: '', amount: ''},
    {
      id: 8,
      label: t<string>('profile.TotalEarnings'),
      amount: calculatedTotalEarnings.toLocaleString() || '0.00',
      isTotal: true,
    },
    {id: 9, label: '', amount: '', isTotal: true},
  ];

  const unpaidMoney = parseFloat(
    payslipData?.periodZZZSummaryDTO?.unpaidMoney || '0',
  );
  const nationalInsurance = parseFloat(
    payslipData?.periodZZZSummaryDTO?.nationalInsurance || '0',
  );
  const monthlyTax = parseFloat(
    payslipData?.periodZZZSummaryDTO?.monthlyTax || '0',
  );
  const martyrsSupport = parseFloat(
    payslipData?.periodZZZSummaryDTO?.martyrsSupport || '0',
  );

  const deductions = [
    {
      id: 1,
      label: t<string>('profile.Penalties'),
      amount: totalPenaltiesAmount.toLocaleString(),
    },
    {
      id: 2,
      label: t<string>('profile.UnpaidLeave'),
      amount: parseFloat(
        payslipData?.periodZZZSummaryDTO?.unpaidMoney || '0',
      ).toLocaleString(),
    },
    {
      id: 3,
      label: t<string>('profile.NationalInsurance'),
      amount: parseFloat(
        payslipData?.periodZZZSummaryDTO?.nationalInsurance || '0',
      ).toLocaleString(),
    },
    {
      id: 4,
      label: t<string>('profile.Taxes'),
      amount: parseFloat(
        payslipData?.periodZZZSummaryDTO?.monthlyTax || '0',
      ).toLocaleString(),
    },
    {
      id: 5,
      label: t<string>('profile.Loan'),
      amount: parseFloat(totalLoan || '0').toLocaleString(),
    },
    {
      id: 6,
      label: t<string>('profile.NonTaxableDeductions'),
      amount: parseFloat(totalNonTaxableDeductions || '0').toLocaleString(),
    },
    {
      id: 7,
      label: t<string>('profile.MartyrsSupport'),
      amount: parseFloat(
        payslipData?.periodZZZSummaryDTO?.martyrsSupport || '0',
      ).toLocaleString(),
    },
  ];

  const calculatedTotalDeductions =
    totalPenaltiesAmount +
    nationalInsurance +
    monthlyTax +
    totalLoan +
    totalNonTaxableDeductions +
    martyrsSupport;

  deductions.push(
    {
      id: 8,
      label: t<string>('profile.TotalDeductions'),
      amount: calculatedTotalDeductions.toLocaleString(),
      isTotal: true,
    },
    {
      id: 9,
      label: t<string>('profile.NetSalary'),
      amount:
        payslipData?.periodZZZSummaryDTO?.netIncome?.toLocaleString() || '0.00',
      isTotal: true,
    },
  );

  const generateAndDownloadPDF = async () => {
    try {
      // Generate PDF
      const htmlContent = `
                <html>
                    <head>
                        <meta charset="utf-8" />
                        <style>
                            body { font-family: Arial, sans-serif; }
                            table {
                                width: 100%;
                                border-collapse: collapse;
                            }
                            th, td {
                                border: 1px solid black;
                                padding: 8px;
                                text-align: center;
                            }
                            th {
                                background-color: #f2f2f2;
                            }
                        </style>
                    </head>
                    <body>
                        <h1 style="text-align:center">${t<string>(
                          'profile.payslip',
                        )}</h1>
                        <h2 style="text-align:center">${
                          payslipData?.company?.name || ''
                        }</h2>
                        <p><strong>${t<string>(
                          'profile.EmployeeName',
                        )}:</strong> ${payslipData?.firstName || '-'} ${
        payslipData?.fatherName || ''
      } ${payslipData?.familyName || ''}</p>
                        <p><strong>${t<string>(
                          'profile.PayPeriod',
                        )}:</strong> ${
        month && year ? month + ' ' + year : '-'
      }</p>
                        <p><strong>${t<string>(
                          'profile.Department',
                        )}:</strong> ${payslipData?.department?.name || ''}</p>
    
                        <table>
                            <thead>
                                <tr>
                                    <th>Earnings</th>
                                    <th>Amount</th>
                                    <th>Deductions</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${earnings
                                  .map(
                                    (earning, index) => `
                                    <tr>
                                        <td>${earning.label}</td>
                                        <td>${earning.amount}</td>
                                        <td>${
                                          deductions[index]?.label || ''
                                        }</td>
                                        <td>${
                                          deductions[index]?.amount || ''
                                        }</td>
                                    </tr>`,
                                  )
                                  .join('')}
                            </tbody>
                        </table>
                    </body>
                </html>
            `;

      // Generate PDF with options
      const options = {
        html: htmlContent,
        fileName: `payslip-${Date.now()}`,
        directory: 'Documents',
      };

      const file = await RNHTMLtoPDF.convert(options);

      if (!file?.filePath) {
        throw new Error('PDF generation failed');
      }

      // Share the PDF
      const shareOptions = {
        url: `file://${file.filePath}`,
        type: 'application/pdf',
        title: 'Payslip',
        failOnCancel: false,
      };

      await Share.open(shareOptions);
      Alert.alert('Success', 'Payslip is ready to share!');
    } catch (error: any) {
      console.error('generateAndDownloadPDF Error:', error);
      Alert.alert(
        'Error',
        error?.message || 'Failed to generate or share the PDF.',
      );
    }
  };

  return (
    <SafeAreaView style={{padding: 20, flex: 1}}>
      <View style={[styles.headerContainer]}>
        <CustomIconButton
          onPress={() => {
            navigation.goBack();
          }}
          style={{display: 'flex', flexDirection: 'row'}}>
          <LeftArrowIcon style={styles.backIcon} />
          <Text style={styles.screenTitle}>{t<string>('back')}</Text>
        </CustomIconButton>
      </View>
      {isFetching && (
        <ActivityIndicator
          color="#00ff00"
          size="large"
          style={{marginTop: '50%', marginBottom: '20%'}}
        />
      )}
      {!isFetching && isSuccess && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{}}>
          <View style={{display: 'flex', alignItems: 'center'}}>
            <Text style={styles.boldBlackText}>
              {t<string>('profile.payslip')}
            </Text>
            <Text style={styles.companyName}>{payslipData?.company?.name}</Text>
            <View style={styles.info_logo}>
              <Image
                source={{
                  uri:
                    appConfg.extra.apiUrl +
                    '/file/' +
                    payslipData?.company?.logo,
                }}
                style={styles.info_logo}
              />
            </View>
          </View>
          <View
            style={[
              {paddingHorizontal: '3%', paddingVertical: '3%'},
              styles.container,
            ]}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 10,
              }}>
              {isArabic ? (
                <>
                  <Text style={{marginEnd: 5, color: '#000'}}>
                    {payslipData?.firstName || '-'}{' '}
                    {payslipData?.fatherName || ''}{' '}
                    {payslipData?.familyName || ''}
                  </Text>
                  <Text style={{fontWeight: '600', color: '#000'}}>
                    {t<string>('profile.EmployeeName')} :
                  </Text>
                </>
              ) : (
                <>
                  <Text style={{fontWeight: '600', color: '#000'}}>
                    {t<string>('profile.EmployeeName')} :
                  </Text>
                  <Text style={{marginStart: 5, color: '#000'}}>
                    {payslipData?.firstName || '-'}{' '}
                    {payslipData?.fatherName || ''}{' '}
                    {payslipData?.familyName || ''}
                  </Text>
                </>
              )}
            </View>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 10,
              }}>
              {isArabic ? (
                <>
                  <Text style={{marginEnd: 5, color: '#000'}}>
                    {month && year ? month + ' ' + year : '-'}
                  </Text>
                  <Text style={{fontWeight: '600', color: '#000'}}>
                    {t<string>('profile.PayPeriod')} :
                  </Text>
                </>
              ) : (
                <>
                  <Text style={{fontWeight: '600', color: '#000'}}>
                    {t<string>('profile.PayPeriod')} :
                  </Text>
                  <Text style={{marginStart: 5, color: '#000'}}>
                    {month && year ? month + ' ' + year : '-'}
                  </Text>
                </>
              )}
            </View>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 10,
              }}>
              {isArabic ? (
                <>
                  <Text style={{marginEnd: 5, color: '#000'}}>
                    {payslipData?.department?.name}
                  </Text>
                  <Text style={{fontWeight: '600', color: '#000'}}>
                    {t<string>('profile.Department')} :
                  </Text>
                </>
              ) : (
                <>
                  <Text style={{fontWeight: '600', color: '#000'}}>
                    {t<string>('profile.Department')} :
                  </Text>
                  <Text style={{marginStart: 5, color: '#000'}}>
                    {payslipData?.department?.name}
                  </Text>
                </>
              )}
            </View>
          </View>
          <TouchableOpacity
            style={styles.buttonstyle}
            onPress={generateAndDownloadPDF}>
            <Text style={{color: '#FFF'}}>
              {t<string>('profile.DownloadasPDF')}
            </Text>
          </TouchableOpacity>
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableHeaderText}>
                {t<string>('profile.Earnings')}
              </Text>
              <Text style={styles.tableHeaderText}>
                {t<string>('profile.Amount')}
              </Text>
              <Text style={styles.tableHeaderText}>
                {t<string>('profile.Deductions')}
              </Text>
              <Text style={styles.tableHeaderText}>
                {t<string>('profile.Amount')}
              </Text>
            </View>

            <View>
              {earnings?.map((earning, index) => (
                <View
                  key={earning.id}
                  style={[styles.tableRow, earning.isTotal && styles.totalRow]}>
                  <Text
                    style={[
                      styles.tableCell,
                      earning.isTotal && styles.totalRow,
                    ]}>
                    {earning.label}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      earning.isTotal && styles.totalRow,
                    ]}>
                    {earning.amount}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      earning.isTotal && styles.totalRow,
                    ]}>
                    {deductions[index]?.label || ''}
                  </Text>
                  <Text
                    style={[
                      styles.tableCell,
                      earning.isTotal && styles.totalRow,
                    ]}>
                    {deductions[index]?.amount || ''}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

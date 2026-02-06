import {CustomIconButton} from '../../components/buttons/CustomButton';
import {t} from 'i18next';
import React from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {usePayslipperiodSummaries} from '../../services/EmployeeService';
import {RootTabScreenProps} from '../../types';
import LeftArrowIcon from '../../assets/svg/left-arrow.svg';

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    width: '100%',
    padding: 10,
    flex: 1,
    marginTop: 30,
    paddingBottom: 20,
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
    fontWeight: '700',
    color: '#000',
    fontFamily: 'poppins-reg',
    fontSize: 16,
    lineHeight: 24,
  },
  rowContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: '5%', // Optional: Add padding between items and the edges
  },
});
const payslipData = [
  {month: 'January', year: 2023, id: 1},
  {month: 'February', year: 2023, id: 2},
];

export default function PayslipMonths({
  navigation,
}: RootTabScreenProps<'PayslipMonths'>) {
  const {
    data: periodSummaries,
    isFetching: periodSummariesisFetching,
    isSuccess: periodSummariesIsSuccess,
  } = usePayslipperiodSummaries();
  const formattedDates = periodSummaries?.map((period: any) => {
    const dateObject = new Date(period?.period?.periodStart); // Access periodStart correctly
    const month = dateObject.toLocaleString('en-US', {month: 'long'});
    const year = dateObject.getFullYear();

    return {month, year, id: period?.period?.id}; // Use period.id instead of the top-level id
  });

  console.log(periodSummaries, 'period summaries');

  return (
    <SafeAreaView>
      {periodSummariesisFetching && (
        <ActivityIndicator
          color="#00ff00"
          size="large"
          style={{marginTop: '50%', marginBottom: '20%'}}
        />
      )}
      {!periodSummariesisFetching &&
        periodSummariesIsSuccess &&
        periodSummaries.length === 0 && (
          <View>
            <Text style={{color: '#000'}}>No Data to Show</Text>
          </View>
        )}
      {!periodSummariesisFetching &&
        periodSummariesIsSuccess &&
        periodSummaries.length !== 0 && (
          <ScrollView style={{paddingBottom: 20}}>
            <View style={[styles.headerContainer]}>
              <CustomIconButton
                onPress={() => {
                  navigation.goBack();
                }}
                style={{display: 'flex', flexDirection: 'row'}}>
                <LeftArrowIcon style={styles.backIcon} />
                <Text style={styles.screenTitle}>
                  {t<string>('profile.payslip')}
                </Text>
              </CustomIconButton>
            </View>
            <View style={styles.rowContainer}>
              {formattedDates.map((item: any) => (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => navigation.navigate('Payslip', {id: item.id})}
                  style={styles.cardContainer}>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text style={styles.boldBlackText}>{item.month}</Text>
                    <Text style={styles.boldBlackText}>{item.year}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}
    </SafeAreaView>
  );
}

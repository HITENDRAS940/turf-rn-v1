import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import Button from '../../components/shared/Button';
import { paymentAPI } from '../../services/paymentApi';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';

// Cashfree SDK Imports
import { 
  CFErrorResponse, 
  CFPaymentGatewayService 
} from 'react-native-cashfree-pg-sdk';
import {
  CFSession,
  CFEnvironment,
  CFUPIIntentCheckoutPayment
} from 'cashfree-pg-api-contract';

const PaymentSelectionScreen = ({ route, navigation }: any) => {
  const { bookingRequest, totalAmount, bookingResponse } = route.params;
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [selectedMethod, setSelectedMethod] = useState<'UPI' | 'CARD_NETBANKING'>('UPI');
  const [processing, setProcessing] = useState(false);

  // Step 3: Set payment callback (componentDidMount / useEffect)
  useEffect(() => {
    console.log('MOUNTED: Setting Cashfree Callback');
    
    const onVerify = (orderID: string) => {
      console.log('✅ Payment Verified - Order ID:', orderID);
      setProcessing(false);
      Alert.alert(
        'Booking Confirmed',
        `Your payment was successful.\nOrder ID: ${orderID}`,
        [{ 
          text: 'View Bookings', 
          onPress: () => {
            navigation.popToTop();
            navigation.navigate('Bookings');
          } 
        }]
      );
    };

    const onError = (error: CFErrorResponse, orderID: string) => {
      console.log('❌ Payment Failed - Order ID:', orderID);
      console.log('Error:', error.getMessage());
      setProcessing(false);
      Alert.alert(
        'Payment Failed', 
        `Error: ${error.getMessage()}\nOrder ID: ${orderID}`
      );
    };

    CFPaymentGatewayService.setCallback({ onVerify, onError });

    return () => {
      console.log('UNMOUNTED: Removing Cashfree Callback');
      CFPaymentGatewayService.removeCallback();
    };
  }, [navigation]);

  const initiatePayment = async () => {
    setProcessing(true);
    try {
      // Step 1: Create Order (Backend)
      const internalOrderId = bookingResponse.reference;
      const payload = {
        internalBookingId: internalOrderId,
        amount: totalAmount,
        customerId: `CUST_${Date.now()}`, 
        customerName: 'Guest User',
        customerEmail: 'guest@example.com', // Placeholder
        customerPhone: '9876543210',
        returnUrl: 'https://yourapp.com/payment-return', // Placeholder, required by backend
        notifyUrl: 'https://turf-booking-backend-o121.onrender.com/webhook/cashfree'  // Placeholder
      };

      console.log('Creating Order with payload:', payload);
      const {  orderId,  paymentSessionId} = await paymentAPI.createOrder(payload);

      console.log('Payment Session ID:', paymentSessionId);
      console.log('Order ID:', orderId);

      // Step 2: Create Session
      const session = new CFSession(
        paymentSessionId,
        orderId,
        CFEnvironment.SANDBOX // Change to CFEnvironment.PRODUCTION for live
      );

      if (selectedMethod === 'UPI') {
        // Step 2.1: Initiate UPI Intent Payment
        console.log('Initiating UPI Intent Payment...');
        const cfPayment = new CFUPIIntentCheckoutPayment(session, null);
        CFPaymentGatewayService.doUPIPayment(cfPayment);
      } else {
        // Step 2.2: Initiate Web Payment (Card, Netbanking, etc.)
        console.log('Initiating Web Payment (Card/NB)...');
        CFPaymentGatewayService.doWebPayment(session);
      }

    } catch (error: any) {
      console.error('Payment Initiation Error:', error);
      Alert.alert('Error', 'Failed to initiate payment');
      setProcessing(false);
    }
  };

  if (processing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.overlayText, { color: theme.colors.text }]}>
          Verifying Payment Status...
        </Text>
        <Text style={[styles.overlaySubText, { color: theme.colors.textSecondary }]}>
          Please do not press back or close the app
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" />
      {/* Header */}
      <LinearGradient 
        colors={['#1F2937', '#111827']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top }]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>Checkout</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Booking Summary */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.secondary]}
          style={styles.card}
        >
          <Text style={styles.cardLabel}>Amount to Pay</Text>
          <Text style={styles.cardAmount}>₹{totalAmount}</Text>
          <View style={styles.divider} />
          
          <View style={styles.detailRow}>
            <Ionicons name="football-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.cardDetail}>{bookingResponse.serviceName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color="rgba(255,255,255,0.8)" />
            <Text style={styles.cardDetail}>
              {format(new Date(bookingRequest.bookingDate), 'EEE, dd MMM yyyy')}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.8)" />
            <View>
              {bookingResponse.slots.map((slot: any, index: number) => (
                <Text key={index} style={styles.cardDetail}>
                  {format(new Date(`2000-01-01T${slot.startTime}`), 'h:mm a')} - {format(new Date(`2000-01-01T${slot.endTime}`), 'h:mm a')}
                </Text>
              ))}
            </View>
          </View>
        </LinearGradient>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Payment Method</Text>

        {/* Payment Methods Selection */}
        <TouchableOpacity 
          style={[
            styles.methodOption, 
            selectedMethod === 'UPI' && styles.methodSelected,
            { borderColor: theme.colors.primary }
          ]}
          onPress={() => setSelectedMethod('UPI')}
        >
          <View style={styles.methodHeader}>
            <Ionicons name="phone-portrait-outline" size={24} color={selectedMethod === 'UPI' ? theme.colors.primary : theme.colors.textSecondary} />
            <Text style={[styles.methodTitle, { color: theme.colors.text }]}>UPI Apps</Text>
            {selectedMethod === 'UPI' && <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />}
          </View>
          <Text style={styles.methodDesc}>PhonePe, Google Pay, Paytm, etc.</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.methodOption, 
            selectedMethod === 'CARD_NETBANKING' && styles.methodSelected,
            { borderColor: theme.colors.primary }
          ]}
          onPress={() => setSelectedMethod('CARD_NETBANKING')}
        >
           <View style={styles.methodHeader}>
            <Ionicons name="card-outline" size={24} color={selectedMethod === 'CARD_NETBANKING' ? theme.colors.primary : theme.colors.textSecondary} />
            <Text style={[styles.methodTitle, { color: theme.colors.text }]}>Card & Netbanking</Text>
            {selectedMethod === 'CARD_NETBANKING' && <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary} />}
          </View>
          <Text style={styles.methodDesc}>Credit/Debit Cards, Netbanking</Text>
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Ionicons name="lock-closed-outline" size={20} color={theme.colors.textSecondary} />
          <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
            Secure payment via Cashfree
          </Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 20, backgroundColor: theme.colors.surface }]}>
        <Button
          title="Pay Now"
          onPress={initiatePayment}
          loading={false}
          style={styles.payButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  backButton: { padding: 8 },
  content: { padding: 20 },
  card: {
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
  },
  cardLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  cardAmount: { color: '#fff', fontSize: 32, fontWeight: '800' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 16 },
  cardDetail: { color: '#fff', fontSize: 15, fontWeight: '500' },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  infoBox: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  infoText: { fontSize: 14 },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  payButton: { height: 56, borderRadius: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 12 },
  methodOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    marginBottom: 12,
  },
  methodSelected: {
    borderWidth: 2,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  methodHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  methodTitle: { fontSize: 16, fontWeight: '600', flex: 1 },
  methodDesc: { fontSize: 13, color: '#666', marginLeft: 36 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  overlayText: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: '600',
  },
  overlaySubText: {
    marginTop: 8,
    fontSize: 14,
  },
});

export default PaymentSelectionScreen;

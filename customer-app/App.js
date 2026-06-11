import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  Car,
  MapPin,
  Calendar,
  CreditCard,
  User,
  ShoppingBag,
  Bell,
  Star,
  Plus,
  Compass,
  ArrowRight,
  Shield,
  CheckCircle,
} from 'lucide-react-native';
import { io } from 'socket.io-client';

const { width } = Dimensions.get('window');
const API_URL = 'http://localhost:4000';

export default function App() {
  // Navigation & Authentication
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState('Home');

  // Booking Flow
  const [vehicles, setVehicles] = useState([
    { id: 'v1', make: 'Honda', model: 'City', licensePlate: 'KA-01-MH-2034', color: 'Black' },
  ]);
  const [selectedVehicle, setSelectedVehicle] = useState('v1');
  const [selectedService, setSelectedService] = useState('detail');
  const [bookingStatus, setBookingStatus] = useState('idle'); // idle, pending, accepted, washing, rating, finished
  const [activeBookingId, setActiveBookingId] = useState(null);
  const [partnerCoords, setPartnerCoords] = useState({ latitude: 12.9816, longitude: 77.6046 });

  // Add Vehicle Modal
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [vehMake, setVehMake] = useState('');
  const [vehModel, setVehModel] = useState('');
  const [vehPlate, setVehPlate] = useState('');
  const [vehColor, setVehColor] = useState('');

  // Rating Screen
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');

  // Subscriptions & Marketplace
  const [purchasedSubscription, setPurchasedSubscription] = useState(null);
  const [notifications, setNotifications] = useState([
    { id: '1', title: 'Welcome to Instant Wash!', body: 'Book your first doorstep vehicle cleaning today.', time: '1h ago' }
  ]);

  const socketRef = useRef(null);

  // Auto-connect to WebSockets when tracking starts
  useEffect(() => {
    if (bookingStatus === 'accepted' || bookingStatus === 'washing') {
      socketRef.current = io(`${API_URL}/tracking`);
      
      socketRef.current.emit('joinBooking', { bookingId: activeBookingId });

      socketRef.current.on('locationUpdated', (data) => {
        setPartnerCoords({
          latitude: data.latitude,
          longitude: data.longitude
        });
      });

      // Simulate partner movements locally if backend is offline
      const interval = setInterval(() => {
        setPartnerCoords((prev) => {
          const latDiff = (12.9716 - prev.latitude) * 0.1;
          const lngDiff = (77.5946 - prev.longitude) * 0.1;
          
          if (Math.abs(latDiff) < 0.0005 && Math.abs(lngDiff) < 0.0005) {
            clearInterval(interval);
            setBookingStatus('washing');
            
            // Advance wash simulation
            setTimeout(() => {
              setBookingStatus('rating');
            }, 6000);
            return { latitude: 12.9716, longitude: 77.5946 };
          }

          return {
            latitude: prev.latitude + latDiff + (Math.random() - 0.5) * 0.0002,
            longitude: prev.longitude + lngDiff + (Math.random() - 0.5) * 0.0002
          };
        });
      }, 1500);

      return () => {
        clearInterval(interval);
        if (socketRef.current) socketRef.current.disconnect();
      };
    }
  }, [bookingStatus, activeBookingId]);

  // Auth Functions
  const handleAuth = () => {
    if (!email || !password) return;

    if (isRegistering) {
      // Register
      const newUser = { id: `u_${Date.now()}`, name: name || 'Customer', email, role: 'CUSTOMER' };
      setUser(newUser);
    } else {
      // Login
      const loggedUser = { id: 'u_101', name: 'Rohan Sharma', email, role: 'CUSTOMER' };
      setUser(loggedUser);
    }
  };

  // Create Booking
  const handleBookNow = () => {
    setBookingStatus('pending');
    setActiveBookingId(`book_${Date.now()}`);

    // Mock automatic partner accept after 3 seconds
    setTimeout(() => {
      setBookingStatus('accepted');
      setPartnerCoords({ latitude: 12.9916, longitude: 77.6246 }); // Start coordinates
    }, 3000);
  };

  // Add Vehicle
  const addVehicle = () => {
    if (!vehMake || !vehModel || !vehPlate) return;
    const newVeh = {
      id: `v_${Date.now()}`,
      make: vehMake,
      model: vehModel,
      licensePlate: vehPlate,
      color: vehColor || 'White'
    };
    setVehicles([...vehicles, newVeh]);
    setSelectedVehicle(newVeh.id);
    setVehicleModalVisible(false);
    setVehMake('');
    setVehModel('');
    setVehPlate('');
    setVehColor('');
  };

  // Submit Rating
  const submitReview = () => {
    setBookingStatus('finished');
    Alert.alert('Thank you!', 'Your feedback helps us maintain premium quality washes.');
    setTimeout(() => {
      setBookingStatus('idle');
      setActiveTab('Home');
    }, 1000);
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.authContainer}>
        <StatusBar style="light" />
        <View style={styles.authHero}>
          <Text style={styles.authLogo}>INSTANT<Text style={{ color: '#06b6d4' }}>WASH</Text></Text>
          <Text style={styles.authTagline}>Premium doorstep vehicle cleaning</Text>
        </View>

        <View style={styles.authCard}>
          <Text style={styles.authTitle}>{isRegistering ? 'Create Account' : 'Welcome Back'}</Text>
          
          {isRegistering && (
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#94a3b8"
              value={name}
              onChangeText={setName}
            />
          )}

          <TextInput
            style={styles.input}
            placeholder="Email Address"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.btnPrimary} onPress={handleAuth}>
            <Text style={styles.btnText}>{isRegistering ? 'Sign Up' : 'Log In'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
            <Text style={styles.authSwitchText}>
              {isRegistering ? 'Already have an account? Log In' : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {/* App Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerGreeting}>Hello, {user.name} 👋</Text>
          <Text style={styles.headerSub}>Ready to shine?</Text>
        </View>
        <TouchableOpacity style={styles.bellBtn} onPress={() => setActiveTab('Notifications')}>
          <Bell size={20} color="#f8fafc" />
          <View style={styles.badgeDot}></View>
        </TouchableOpacity>
      </View>

      {/* Main Tabs Navigation */}
      <View style={{ flex: 1 }}>
        {activeTab === 'Home' && (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            
            {/* Booking Flow Screen Overlay */}
            {bookingStatus !== 'idle' ? (
              <View style={styles.trackingContainer}>
                <View style={styles.trackingMapMock}>
                  {/* Custom SVG/Vector layout for tracking */}
                  <View style={styles.mapGridLineH}></View>
                  <View style={styles.mapGridLineV}></View>
                  
                  {/* Customer house pin */}
                  <View style={styles.customerPin}>
                    <MapPin size={24} color="#f43f5e" />
                    <Text style={styles.pinLabel}>Your Car</Text>
                  </View>

                  {/* Partner moving car dot */}
                  {(bookingStatus === 'accepted' || bookingStatus === 'washing') && (
                    <View style={[styles.partnerPin, { 
                      transform: [
                        { translateX: (partnerCoords.longitude - 77.6046) * 5000 },
                        { translateY: -(partnerCoords.latitude - 12.9816) * 5000 }
                      ]
                    }]}>
                      <Compass size={24} color="#06b6d4" />
                      <Text style={styles.partnerPinLabel}>Detailer</Text>
                    </View>
                  )}
                </View>

                {/* Status sheet */}
                <View style={styles.statusSheet}>
                  <Text style={styles.statusTitle}>
                    {bookingStatus === 'pending' && 'Finding Nearby Partner...'}
                    {bookingStatus === 'accepted' && 'Detailer On The Way'}
                    {bookingStatus === 'washing' && 'Cleaning In Progress'}
                    {bookingStatus === 'rating' && 'Service Finished'}
                  </Text>
                  
                  {bookingStatus === 'pending' && (
                    <View style={styles.loaderRow}>
                      <ActivityIndicator size="small" color="#06b6d4" />
                      <Text style={styles.statusDescription}>Matching you with the nearest cleaning professional...</Text>
                    </View>
                  )}

                  {bookingStatus === 'accepted' && (
                    <View>
                      <Text style={styles.statusDescription}>Vikram Singh is arriving in 5-10 mins with vacuum & power washer.</Text>
                      <Text style={styles.coords}>GPS Coordinate: {partnerCoords.latitude.toFixed(4)}, {partnerCoords.longitude.toFixed(4)}</Text>
                    </View>
                  )}

                  {bookingStatus === 'washing' && (
                    <View>
                      <Text style={styles.statusDescription}>Pressure washing and shampoo foam application is active.</Text>
                      <View style={styles.progressBarBg}>
                        <View style={styles.progressBarFill}></View>
                      </View>
                    </View>
                  )}

                  {bookingStatus === 'rating' && (
                    <View style={styles.ratingSheet}>
                      <Text style={styles.statusDescription}>Please rate your service quality:</Text>
                      <View style={styles.starRow}>
                        {[1,2,3,4,5].map(star => (
                          <TouchableOpacity key={star} onPress={() => setRating(star)}>
                            <Star size={32} color={star <= rating ? '#eab308' : '#475569'} fill={star <= rating ? '#eab308' : 'transparent'} />
                          </TouchableOpacity>
                        ))}
                      </View>
                      <TextInput 
                        style={styles.reviewInput} 
                        placeholder="Add review (Optional)" 
                        placeholderTextColor="#94a3b8"
                        value={review}
                        onChangeText={setReview}
                      />
                      <TouchableOpacity style={styles.btnPrimary} onPress={submitReview}>
                        <Text style={styles.btnText}>Submit Feedback</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            ) : (
              <View>
                {/* Active Subscription Info */}
                {purchasedSubscription && (
                  <View style={styles.subActiveBanner}>
                    <Shield size={20} color="#06b6d4" />
                    <Text style={styles.subBannerText}>
                      Active Plan: {purchasedSubscription.name} ({purchasedSubscription.washes} washes left)
                    </Text>
                  </View>
                )}

                {/* Service Picker */}
                <Text style={styles.sectionTitle}>Select Wash Service</Text>
                
                <TouchableOpacity 
                  style={[styles.serviceCard, selectedService === 'basic' && styles.serviceCardActive]}
                  onPress={() => setSelectedService('basic')}
                >
                  <View style={styles.serviceTextGroup}>
                    <Text style={styles.serviceName}>Eco Dry Wash</Text>
                    <Text style={styles.serviceDesc}>Waterless exterior wipe + tires shine</Text>
                  </View>
                  <Text style={styles.servicePrice}>₹299</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.serviceCard, selectedService === 'detail' && styles.serviceCardActive]}
                  onPress={() => setSelectedService('detail')}
                >
                  <View style={styles.serviceTextGroup}>
                    <Text style={styles.serviceName}>Doorstep Foam Wash & Vacuum</Text>
                    <Text style={styles.serviceDesc}>Deep foam wash + intensive interior vacuuming</Text>
                  </View>
                  <Text style={styles.servicePrice}>₹499</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.serviceCard, selectedService === 'premium' && styles.serviceCardActive]}
                  onPress={() => setSelectedService('premium')}
                >
                  <View style={styles.serviceTextGroup}>
                    <Text style={styles.serviceName}>Gold Ceramic Coating Wax</Text>
                    <Text style={styles.serviceDesc}>Deep detailing + premium wax protection coating</Text>
                  </View>
                  <Text style={styles.servicePrice}>₹999</Text>
                </TouchableOpacity>

                {/* Vehicle Selector */}
                <Text style={styles.sectionTitle}>Service Vehicle</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehScroll}>
                  {vehicles.map(v => (
                    <TouchableOpacity 
                      key={v.id}
                      style={[styles.vehCard, selectedVehicle === v.id && styles.vehCardActive]}
                      onPress={() => setSelectedVehicle(v.id)}
                    >
                      <Car size={24} color={selectedVehicle === v.id ? '#06b6d4' : '#94a3b8'} />
                      <Text style={styles.vehName}>{v.make} {v.model}</Text>
                      <Text style={styles.vehPlate}>{v.licensePlate}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity style={styles.addVehBtn} onPress={() => setVehicleModalVisible(true)}>
                    <Plus size={24} color="#06b6d4" />
                    <Text style={styles.addVehText}>Add Vehicle</Text>
                  </TouchableOpacity>
                </ScrollView>

                {/* Checkout Booking */}
                <TouchableOpacity style={styles.bookBtn} onPress={handleBookNow}>
                  <Text style={styles.bookBtnText}>Confirm Booking (₹{selectedService === 'basic' ? '299' : selectedService === 'detail' ? '499' : '999'})</Text>
                  <ArrowRight size={20} color="#0f172a" />
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}

        {activeTab === 'Vehicles' && (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.sectionTitle}>Garage</Text>
            {vehicles.map(v => (
              <View key={v.id} style={styles.garageCard}>
                <Car size={36} color="#06b6d4" />
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={styles.garageVehTitle}>{v.make} {v.model} ({v.color})</Text>
                  <Text style={styles.garagePlate}>{v.licensePlate}</Text>
                </View>
              </View>
            ))}
            <TouchableOpacity style={styles.btnSecondary} onPress={() => setVehicleModalVisible(true)}>
              <Plus size={20} color="#f8fafc" style={{ marginRight: 8 }} />
              <Text style={styles.btnText}>Register New Vehicle</Text>
            </TouchableOpacity>
          </ScrollView>
        )}

        {activeTab === 'Marketplace' && (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.sectionTitle}>Washes Packages</Text>
            {[
              { id: 'sub1', name: 'Silver Wash Package', price: 1499, washes: 4, desc: 'Save 25%. Standard interior/exterior wash' },
              { id: 'sub2', name: 'Gold Wash Package', price: 2799, washes: 8, desc: 'Save 30%. Deep vacuum & foam washes' },
            ].map(plan => (
              <View key={plan.id} style={styles.marketPlanCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planDesc}>{plan.desc}</Text>
                  <Text style={styles.planWashes}>{plan.washes} Washes • Validity 30 days</Text>
                </View>
                <TouchableOpacity 
                  style={styles.planBuyBtn}
                  onPress={() => {
                    setPurchasedSubscription(plan);
                    Alert.alert('Subscription Activated!', `You bought the ${plan.name}`);
                  }}
                >
                  <Text style={{ color: '#0f172a', fontWeight: 'bold' }}>₹{plan.price}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        )}

        {activeTab === 'Notifications' && (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            {notifications.map(n => (
              <View key={n.id} style={styles.notificationCard}>
                <View style={styles.notifDot}></View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.notifTitle}>{n.title}</Text>
                  <Text style={styles.notifBody}>{n.body}</Text>
                  <Text style={styles.notifTime}>{n.time}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Tabs bar */}
      <View style={styles.tabsContainer}>
        {['Home', 'Vehicles', 'Marketplace', 'Notifications'].map(tab => (
          <TouchableOpacity 
            key={tab}
            style={styles.tabItem}
            onPress={() => setActiveTab(tab)}
          >
            {tab === 'Home' && <Compass size={22} color={activeTab === tab ? '#06b6d4' : '#94a3b8'} />}
            {tab === 'Vehicles' && <Car size={22} color={activeTab === tab ? '#06b6d4' : '#94a3b8'} />}
            {tab === 'Marketplace' && <ShoppingBag size={22} color={activeTab === tab ? '#06b6d4' : '#94a3b8'} />}
            {tab === 'Notifications' && <Bell size={22} color={activeTab === tab ? '#06b6d4' : '#94a3b8'} />}
            <Text style={[styles.tabLabel, { color: activeTab === tab ? '#06b6d4' : '#94a3b8' }]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Add Vehicle Modal */}
      <Modal visible={vehicleModalVisible} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Vehicle</Text>
            
            <TextInput
              style={styles.modalInput}
              placeholder="Brand Make (e.g. Maruti, Toyota)"
              placeholderTextColor="#94a3b8"
              value={vehMake}
              onChangeText={setVehMake}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Model Name (e.g. Swift, Fortuner)"
              placeholderTextColor="#94a3b8"
              value={vehModel}
              onChangeText={setVehModel}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="License Number (Plate)"
              placeholderTextColor="#94a3b8"
              value={vehPlate}
              onChangeText={setVehPlate}
              autoCapitalize="characters"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Color"
              placeholderTextColor="#94a3b8"
              value={vehColor}
              onChangeText={setVehColor}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity style={styles.btnSecondary} onPress={() => setVehicleModalVisible(false)}>
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={addVehicle}>
                <Text style={styles.btnText}>Add Car</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  authContainer: {
    flex: 1,
    backgroundColor: '#090d16',
    justifyContent: 'center',
    padding: 24,
  },
  authHero: {
    alignItems: 'center',
    marginBottom: 40,
  },
  authLogo: {
    fontSize: 36,
    fontWeight: '900',
    color: '#f8fafc',
    letterSpacing: 2,
  },
  authTagline: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 8,
  },
  authCard: {
    backgroundColor: '#131c2e',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  authTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 20,
    textAlign: 'center',
  },
  authSwitchText: {
    color: '#06b6d4',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    padding: 14,
    color: '#f8fafc',
    fontSize: 15,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  headerGreeting: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  headerSub: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  bellBtn: {
    backgroundColor: '#1e293b',
    padding: 10,
    borderRadius: 12,
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#f43f5e',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginTop: 24,
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  serviceCardActive: {
    borderColor: '#06b6d4',
    backgroundColor: 'rgba(6, 182, 212, 0.05)',
  },
  serviceTextGroup: {
    flex: 1,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  serviceDesc: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  servicePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#06b6d4',
    marginLeft: 16,
  },
  vehScroll: {
    marginBottom: 20,
  },
  vehCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 14,
    marginRight: 12,
    width: 140,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  vehCardActive: {
    borderColor: '#06b6d4',
    backgroundColor: 'rgba(6, 182, 212, 0.05)',
  },
  vehName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginTop: 8,
  },
  vehPlate: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  addVehBtn: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#06b6d4',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    width: 140,
    backgroundColor: 'rgba(6, 182, 212, 0.02)',
  },
  addVehText: {
    fontSize: 12,
    color: '#06b6d4',
    fontWeight: '600',
    marginTop: 8,
  },
  bookBtn: {
    backgroundColor: '#06b6d4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 14,
    marginTop: 24,
    gap: 8,
  },
  bookBtnText: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: 'bold',
  },
  btnPrimary: {
    backgroundColor: '#06b6d4',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  btnText: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: 'bold',
  },
  tabsContainer: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#131c2e',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  subActiveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.2)',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  subBannerText: {
    color: '#06b6d4',
    fontWeight: '600',
    fontSize: 13,
  },
  garageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 14,
    marginBottom: 16,
  },
  garageVehTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  garagePlate: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
  marketPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 20,
    borderRadius: 14,
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  planName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  planDesc: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  planWashes: {
    fontSize: 13,
    color: '#06b6d4',
    fontWeight: '600',
    marginTop: 8,
  },
  planBuyBtn: {
    backgroundColor: '#06b6d4',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  notifDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#06b6d4',
    marginTop: 6,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#f8fafc',
  },
  notifBody: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  notifTime: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 6,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    padding: 12,
    color: '#f8fafc',
    fontSize: 14,
    marginBottom: 14,
  },
  modalBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 10,
  },
  trackingContainer: {
    flex: 1,
  },
  trackingMapMock: {
    height: 250,
    backgroundColor: '#131c2e',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
  },
  mapGridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  mapGridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  customerPin: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -12,
    marginTop: -28,
    alignItems: 'center',
  },
  pinLabel: {
    fontSize: 10,
    color: '#f43f5e',
    fontWeight: 'bold',
    marginTop: 2,
  },
  partnerPin: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -12,
    marginTop: -28,
    alignItems: 'center',
  },
  partnerPinLabel: {
    fontSize: 10,
    color: '#06b6d4',
    fontWeight: 'bold',
    marginTop: 2,
  },
  statusSheet: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 8,
  },
  statusDescription: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  coords: {
    fontSize: 11,
    color: '#06b6d4',
    marginTop: 8,
    fontFamily: 'monospace',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#334155',
    borderRadius: 3,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#06b6d4',
    width: '45%', // Simulates progress
  },
  ratingSheet: {
    marginTop: 12,
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 16,
  },
  reviewInput: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    padding: 12,
    color: '#f8fafc',
    fontSize: 14,
    marginBottom: 16,
    minHeight: 60,
    textAlignVertical: 'top',
  },
});

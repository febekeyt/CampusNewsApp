import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initDatabase } from './src/database/database';

// Import screens
import LoginScreen from './src/components/Auth/LoginScreen';
import RegisterScreen from './src/components/Auth/RegisterScreen';
import AdminDashboard from './src/components/Admin/AdminDashboard';
import UserDashboard from './src/components/User/UserDashboard';

const Stack = createNativeStackNavigator();

export default function App() {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const initializeDB = async () => {
      try {
        await initDatabase();
        setDbInitialized(true);
      } catch (error) {
        Alert.alert('Error', 'Failed to initialize database');
        console.error(error);
      }
    };

    initializeDB();
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!dbInitialized) {
    return (
      <View style={styles.container}>
        <Text>Loading Campus News App...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Stack.Navigator>
        {!currentUser ? (
          <>
            {/* Login Screen */}
            <Stack.Screen name="Login" options={{ headerShown: false }}>
              {(props) => (
                <LoginScreen
                  {...props}
                  onLoginSuccess={handleLogin} // FIXED: proper prop name
                  onSwitchToRegister={() => props.navigation.navigate('Register')}
                />
              )}
            </Stack.Screen>

            {/* Register Screen */}
            <Stack.Screen name="Register" options={{ headerShown: false }}>
              {(props) => (
                <RegisterScreen
                  {...props}
                  onRegisterSuccess={() => props.navigation.navigate('Login')}
                  onSwitchToLogin={() => props.navigation.navigate('Login')}
                />
              )}
            </Stack.Screen>
          </>
        ) : currentUser.role === 'admin' ? (
          <Stack.Screen name="AdminDashboard" options={{ headerShown: false }}>
            {(props) => <AdminDashboard {...props} user={currentUser} onLogout={handleLogout} />}
          </Stack.Screen>
        ) : (
          <Stack.Screen name="UserDashboard" options={{ headerShown: false }}>
            {(props) => <UserDashboard {...props} user={currentUser} onLogout={handleLogout} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});

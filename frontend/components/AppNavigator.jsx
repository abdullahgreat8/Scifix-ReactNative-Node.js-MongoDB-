import * as React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import LoginPage from './LoginPage';
import HomePage from './HomePage';
import Dashboard from './Dashboard';
import Adduser from './Adduser';
import Removeuser from './Removeuser';
import WorkerPage from './WorkerPage';
import DeleteComplaints from './DeleteComplaints';
import AllComplaints from './AllComplaints';
import AddExhibit from './AddExhibit';
import RemoveExhibit from './RemoveExhibit';
import GenerateReport from './GenerateReport';
import FloorDetails from './FloorDetails';


const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Login">
      <Stack.Screen name="Login" component={LoginPage} options={{ headerShown: false }} />
      <Stack.Screen name="Home" component={HomePage} options={{ headerShown: false }} />
      <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
      <Stack.Screen name="Adduser" component={Adduser} options={{ headerShown: false }} />
      <Stack.Screen name="Removeuser" component={Removeuser} options={{ headerShown: false }} />
      <Stack.Screen name="WorkerPage" component={WorkerPage} options={{ headerShown: false }} />
      <Stack.Screen name="DeleteComplaints" component={DeleteComplaints} options={{ headerShown: false }} />
      <Stack.Screen name="AllComplaints" component={AllComplaints} options={{ headerShown: false }} />
      <Stack.Screen name="RemoveExhibit" component={RemoveExhibit} options={{ headerShown: false }} />
      <Stack.Screen name="AddExhibit" component={AddExhibit} options={{ headerShown: false }} />
      <Stack.Screen name="GenerateReport" component={GenerateReport} options={{ headerShown: false }} />
      <Stack.Screen name="FloorDetails" component={FloorDetails} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
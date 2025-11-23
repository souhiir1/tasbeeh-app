import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Vibration,
  SafeAreaView,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
const deleteIcon = require('./delete.png');
const editIcon = require('./edit.png');


const COUNT_KEY = "@tasbeeh_count_v3";
const DHIKR_KEY = "@saved_dhikrs_v3";
const VIBRATION_KEY = "@vibration_enabled";


export default function App() {
  const [count, setCount] = useState(0);
  const [savedDhikrs, setSavedDhikrs] = useState([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showList, setShowList] = useState(false);
  const [dhikrTitle, setDhikrTitle] = useState("");
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  
  const vibrationIcon = vibrationEnabled 
    ? require('./activate_vibration.png')
    : require('./deactivate_vibration.png');
  
  const resetIcon = require('./refresh.png');
  const saveIcon = require('./save.png');
  const listIcon = require('./list.png');

  useEffect(() => {
    (async () => {
      const v = await AsyncStorage.getItem(COUNT_KEY);
      const d = await AsyncStorage.getItem(DHIKR_KEY);
      const vib = await AsyncStorage.getItem(VIBRATION_KEY);
      if (v) setCount(parseInt(v, 10));
      if (d) setSavedDhikrs(JSON.parse(d));
      if (vib !== null) setVibrationEnabled(JSON.parse(vib));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(COUNT_KEY, String(count));
  }, [count]);

  useEffect(() => {
    AsyncStorage.setItem(VIBRATION_KEY, JSON.stringify(vibrationEnabled));
  }, [vibrationEnabled]);

  const vibrate = () => {
    if (vibrationEnabled) {
      if (Platform.OS === "android") Vibration.vibrate(40);
      else Vibration.vibrate();
    }
  };

  const increment = () => {
    setCount((c) => c + 1);
    vibrate();
  };

  const confirmReset = () => {
    Alert.alert("Reset Counter", "Are you sure you want to reset?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes",
        onPress: () => {
          setCount(0);
          vibrate();
        },
      },
    ]);
  };
const handleDeleteDhikr = (index) => {
  Alert.alert(
    "Delete Dhikr",
    "Are you sure you want to delete this dhikr?",
    [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Delete", 
        style: "destructive",
        onPress: async () => {
          const updatedList = savedDhikrs.filter((_, i) => i !== index);
          setSavedDhikrs(updatedList);
          await AsyncStorage.setItem(DHIKR_KEY, JSON.stringify(updatedList));
        }
      }
    ]
  );
};


const handleEditDhikr = (index) => {
  const dhikrToEdit = savedDhikrs[index];
  setDhikrTitle(dhikrToEdit.title);
  setCount(dhikrToEdit.count);
  setShowSaveModal(true);

  const updatedList = savedDhikrs.filter((_, i) => i !== index);
  setSavedDhikrs(updatedList);
};

  const handleSave = async () => {
    if (!dhikrTitle.trim()) {
      Alert.alert("Missing Title", "Please enter a name for your dhikr.");
      return;
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const newDhikr = { title: dhikrTitle, count, date: dateStr };
    const updatedList = [...savedDhikrs, newDhikr];
    await AsyncStorage.setItem(DHIKR_KEY, JSON.stringify(updatedList));
    setSavedDhikrs(updatedList);
    setDhikrTitle("");
    setShowSaveModal(false);
    setCount(0);
    Alert.alert("Saved", "Your dhikr has been saved successfully.");
  };

  const toggleVibration = () => {
    setVibrationEnabled(!vibrationEnabled);
  };

  return (
    <SafeAreaView style={styles.screen}>
    
      <View style={styles.deviceContainer}>

        <View style={styles.deviceBody}>
     
          <View style={styles.bezel}>
          
            <View style={styles.lcdContainer}>
              <View style={styles.lcdScreen}>
                <Text style={styles.lcdText}>{String(count).padStart(3, '0')}</Text>
                <View style={styles.lcdGrid} />
              </View>
              <View style={styles.lcdLabel}>
                <Text style={styles.lcdLabelText}>DIGITAL TASBEEH</Text>
              </View>
            </View>

            <View style={styles.controlsContainer}>
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={confirmReset}
                activeOpacity={0.7}
              >
                <View style={styles.resetBtnInner}>
                  <Image source={resetIcon} style={styles.iconImage} />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.vibrationBtn}
                onPress={toggleVibration}
                activeOpacity={0.7}
              >
                <View style={styles.vibrationBtnInner}>
                  <Image source={vibrationIcon} style={styles.iconImage} />
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mainButton}
                onPress={increment}
                activeOpacity={0.8}
              >
                <View style={styles.mainButtonOuter}>
                  <View style={styles.mainButtonInner}>
                    <Text style={styles.mainButtonText}>COUNT</Text>
                    <View style={styles.buttonIndicator} />
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => setShowSaveModal(true)}
        >
          <Image source={saveIcon} style={styles.smallIcon} />
          <Text style={styles.saveBtnText}>Save Dhikr</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.listBtn}
          onPress={() => setShowList(true)}
        >
          <Image source={listIcon} style={styles.smallIcon} />
          <Text style={styles.saveBtnText}>Saved Dhikrs</Text>
        </TouchableOpacity>
      </View>


      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Tasbeeh Counter v3.0.0</Text>
      </View>

      <Modal visible={showSaveModal} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Save Dhikr</Text>
              <View style={styles.modalCountBadge}>
                <Text style={styles.modalCountText}>{count}</Text>
              </View>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Enter dhikr title..."
              placeholderTextColor="#999"
              value={dhikrTitle}
              onChangeText={setDhikrTitle}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.saveModalBtn]}
                onPress={handleSave}
              >
                <Image source={saveIcon} style={styles.modalIcon} />
                <Text style={styles.modalBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelModalBtn]}
                onPress={() => setShowSaveModal(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showList} animationType="slide">
        <SafeAreaView style={styles.listWrap}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Saved Dhikrs</Text>
            <TouchableOpacity
              style={styles.closeListBtn}
              onPress={() => setShowList(false)}
            >
              <Text style={styles.closeListText}>Close</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView
            contentContainerStyle={styles.listContent}
          >
            {savedDhikrs.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No saved dhikrs yet</Text>
              </View>
            ) : (
          savedDhikrs.map((d, i) => (
  <View key={i} style={styles.dhikrItem}>
    <View style={styles.dhikrCircle}>
      <Text style={styles.dhikrCount}>{d.count}</Text>
    </View>
    <View style={styles.dhikrInfo}>
      <Text style={styles.dhikrTitle}>{d.title}</Text>
      <Text style={styles.dhikrDate}>{d.date}</Text>
    </View>
    <View style={styles.dhikrActions}>
  <TouchableOpacity onPress={() => handleEditDhikr(i)}>
    <Image source={editIcon} style={styles.actionIcon} />
  </TouchableOpacity>
  <TouchableOpacity onPress={() => handleDeleteDhikr(i)}>
    <Image source={deleteIcon} style={styles.actionIcon} />
  </TouchableOpacity>
</View>

  </View>
))

            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const DEVICE_WIDTH = 300;
const DEVICE_HEIGHT = 450;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    justifyContent: "center",
  },
  deviceContainer: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
actionIcon: {
  width: 24,
  height: 24,
  resizeMode: "contain",
  marginHorizontal: 5,
}

,
  deviceBody: {
    width: DEVICE_WIDTH,
    height: DEVICE_HEIGHT,
    backgroundColor: "#162447",
    borderRadius: 40,
    padding: 20,
    borderWidth: 8,
    borderColor: "#0f3460",
  },
  bezel: {
    flex: 1,
    backgroundColor: "#1f4068",
    borderRadius: 30,
    padding: 15,
    alignItems: "center",
    justifyContent: "space-between",
  },
  lcdContainer: {
    alignItems: "center",
    width: "100%",
  },
  lcdScreen: {
    width: "90%",
    height: 100,
    backgroundColor: "#0d2818",
    borderRadius: 12,
    borderWidth: 4,
    borderColor: "#1BE96A",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 10,
  },
  lcdText: {
    fontSize: 58,
    fontWeight: "900",
    color: "#1BE96A",
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
    textShadowColor: "#1BE96A",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
    zIndex: 2,
  },
  lcdGrid: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "transparent",
    opacity: 0.1,
  },
  lcdLabel: {
    backgroundColor: "#0f3460",
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#1BE96A",
  },
  lcdLabelText: {
    color: "#1BE96A",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  controlsContainer: {
    width: "100%",
    alignItems: "center",
    gap: 15,
  },
  resetBtn: {
    position: "absolute",
    top: -80,
    left: 30,
    zIndex: 1,
  },
  resetBtnInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#2d3047",
    borderWidth: 3,
    borderColor: "#ff6b6b",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  vibrationBtn: {
    position: "absolute",
    top: -80,
    right: 30,
    zIndex: 1,
  },
  vibrationBtnInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#2d3047",
    borderWidth: 3,
    borderColor: "#4ECDC4",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconImage: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  smallIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    marginRight: 8,
  },
  modalIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
    marginRight: 6,
  },
  mainButton: {
    marginTop: 20,
  },
  mainButtonOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#2d3047",
    borderWidth: 6,
    borderColor: "#4ECDC4",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
  },
  mainButtonInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#4ECDC4",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: "#2d3047",
  },
  mainButtonText: {
    color: "#1a1a2e",
    fontWeight: "bold",
    fontSize: 14,
    letterSpacing: 1,
  },
  buttonIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#1a1a2e",
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 40,
    width: "80%",
    gap: 15,
  },
  saveBtn: {
    backgroundColor: "#1BE96A",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "center",
    shadowColor: "#1BE96A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  listBtn: {
    backgroundColor: "#3A8DFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "center",
    shadowColor: "#3A8DFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  versionContainer: {
    marginTop: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  versionText: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 12,
    fontWeight: "500",
    letterSpacing: 0.5,
  },
  modalWrap: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#1f4068",
    padding: 25,
    borderRadius: 20,
    width: "85%",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#1BE96A",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
  },
  modalCountBadge: {
    backgroundColor: "#1BE96A",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  modalCountText: {
    color: "#002a10",
    fontWeight: "bold",
    fontSize: 16,
  },
  input: {
    width: "100%",
    borderColor: "#1BE96A",
    borderWidth: 2,
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    backgroundColor: "#0f3460",
    color: "#fff",
    fontSize: 16,
  },
  modalBtns: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    gap: 10,
  },
  modalBtn: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  saveModalBtn: {
    backgroundColor: "#1BE96A",
  },
  cancelModalBtn: {
    backgroundColor: "#ff6b6b",
  },
  modalBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  listWrap: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 2,
    borderBottomColor: "#1f4068",
  },
  listTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#fff",
  },
  listContent: {
    padding: 20,
  },
  dhikrItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1f4068",
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "#1BE96A",
  },
  dhikrCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#0f3460",
    borderWidth: 3,
    borderColor: "#1BE96A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  dhikrCount: {
    fontSize: 20,
    color: "#1BE96A",
    fontWeight: "bold",
  },
  dhikrInfo: {
    flex: 1,
  },
  dhikrTitle: {
    fontWeight: "700",
    fontSize: 18,
    color: "#fff",
    marginBottom: 4,
  },
  dhikrDate: {
    fontSize: 14,
    color: "#ccc",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyStateText: {
    color: "#ccc",
    fontSize: 16,
  },
  closeListBtn: {
  backgroundColor: "#ff6b6b",
  paddingHorizontal: 15,
  paddingVertical: 8,
  borderRadius: 12,
},
closeListText: {
  color: "#fff",
  fontWeight: "700",
  fontSize: 16,
},
});
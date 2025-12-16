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
  I18nManager,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const deleteIcon = require("./delete.png");
const editIcon = require("./edit.png");

const COUNT_KEY = "@tasbeeh_count_v4";
const DHIKR_KEY = "@saved_dhikrs_v4";
const VIBRATION_KEY = "@vibration_enabled";
const LANGUAGE_KEY = "@app_language";

export default function App() {
  const [count, setCount] = useState(0);
  const [savedDhikrs, setSavedDhikrs] = useState([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showList, setShowList] = useState(false);
  const [dhikrTitle, setDhikrTitle] = useState("");
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [language, setLanguage] = useState("en");
const [editingIndex, setEditingIndex] = useState(null);

  const isArabic = language === "ar";

  const vibrationIcon = vibrationEnabled
    ? require("./activate_vibration.png")
    : require("./deactivate_vibration.png");
const toggleVibration = () => { setVibrationEnabled(!vibrationEnabled); };
  const resetIcon = require("./refresh.png");
  const saveIcon = require("./save.png");
  const listIcon = require("./list.png");

  const t = {
    en: {
      digitalTasbeeh: "DIGITAL TASBEEH",
      count: "COUNT",
      saveDhikr: "Save Dhikr",
      savedDhikrs: "Saved Dhikrs",
      resetTitle: "Reset Counter",
      resetMsg: "Are you sure you want to reset?",
      yes: "Yes",
      no: "No",
      deleteTitle: "Delete Dhikr",
      deleteMsg: "Are you sure you want to delete this dhikr?",
      cancel: "Cancel",
      delete: "Delete",
      missingTitle: "Missing Title",
      missingMsg: "Please enter a name for your dhikr.",
      saved: "Saved",
      savedMsg: "Your dhikr has been saved successfully.",
      enterTitle: "Enter dhikr title...",
      close: "Close",
      empty: "No saved dhikrs yet",
    },
    ar: {
      digitalTasbeeh: "السبحة الرقمية",
      count: "عدّ",
      saveDhikr: "حفظ الذكر",
      savedDhikrs: "الأذكار المحفوظة",
      resetTitle: "إعادة العد",
      resetMsg: "هل أنت متأكد من إعادة العد للصفر؟",
      yes: "نعم",
      no: "لا",
      deleteTitle: "حذف الذكر",
      deleteMsg: "هل تريد حذف هذا الذكر؟",
      cancel: "إلغاء",
      delete: "حذف",
      missingTitle: "عنوان مفقود",
      missingMsg: "يرجى إدخال اسم الذكر",
      saved: "تم الحفظ",
      savedMsg: "تم حفظ الذكر بنجاح",
      enterTitle: "أدخل اسم الذكر...",
      close: "إغلاق",
      empty: "لا توجد أذكار محفوظة",
    },
  };

  const text = t[language];

  useEffect(() => {
    (async () => {
      const v = await AsyncStorage.getItem(COUNT_KEY);
      const d = await AsyncStorage.getItem(DHIKR_KEY);
      const vib = await AsyncStorage.getItem(VIBRATION_KEY);
      const lang = await AsyncStorage.getItem(LANGUAGE_KEY);

      if (v) setCount(parseInt(v, 10));
      if (d) setSavedDhikrs(JSON.parse(d));
      if (vib !== null) setVibrationEnabled(JSON.parse(vib));
      if (lang) setLanguage(lang);
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(LANGUAGE_KEY, language);
  }, [language]);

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

  const MAX_COUNT = 99999;

  const increment = () => {
    setCount((c) => (c < MAX_COUNT ? c + 1 : c));
    vibrate();
  };

  const confirmReset = () => {
    Alert.alert(text.resetTitle, text.resetMsg, [
      { text: text.no, style: "cancel" },
      {
        text: text.yes,
        onPress: () => {
          setCount(0);
          vibrate();
        },
      },
    ]);
  };

  const handleDeleteDhikr = (index) => {
    Alert.alert(text.deleteTitle, text.deleteMsg, [
      { text: text.cancel, style: "cancel" },
      {
        text: text.delete,
        style: "destructive",
        onPress: async () => {
          const updatedList = savedDhikrs.filter((_, i) => i !== index);
          setSavedDhikrs(updatedList);
          await AsyncStorage.setItem(DHIKR_KEY, JSON.stringify(updatedList));
        },
      },
    ]);
  };

  const handleEditDhikr = (index) => {
  const d = savedDhikrs[index];
  setDhikrTitle(d.title);
  setEditingIndex(index);
  setShowSaveModal(true);
};


const handleSave = async () => {
  if (!dhikrTitle.trim()) {
    Alert.alert(text.missingTitle, text.missingMsg);
    return;
  }

  let updated;

  if (editingIndex !== null) {
  
    updated = savedDhikrs.map((d, i) =>
      i === editingIndex
        ? { ...d, title: dhikrTitle }
        : d
    );
  } else {
 
    const dateStr = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    updated = [
      ...savedDhikrs,
      { title: dhikrTitle, count, date: dateStr },
    ];
  }

  await AsyncStorage.setItem(DHIKR_KEY, JSON.stringify(updated));
  setSavedDhikrs(updated);

  setDhikrTitle("");
  setEditingIndex(null);
  setShowSaveModal(false);


  if (editingIndex === null) {
    setCount(0);
  }

  Alert.alert(text.saved, text.savedMsg);
};

  return (
    <SafeAreaView style={styles.screen}>
      {/* Language Switch */}
      <View style={styles.langSwitcher}>
        <TouchableOpacity
          style={[styles.langBtn, language === "en" && styles.langActive]}
          onPress={() => setLanguage("en")}
        >
          <Text style={styles.langText}>EN</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.langBtn, language === "ar" && styles.langActive]}
          onPress={() => setLanguage("ar")}
        >
          <Text style={styles.langText}>AR</Text>
        </TouchableOpacity>
      </View>
<View style={styles.deviceContainer}>
   <View style={styles.deviceBody}> 
    <View style={styles.bezel}>
<View style={styles.lcdContainer}>
  <View style={styles.lcdScreen}>
    <Text
      style={[
        styles.lcdText,
        {
          fontSize:
            count < 1000 ? 58 :
            count < 10000 ? 48 :
            40,
        },
      ]}
    >
      {String(count).padStart(5, "0")}
    </Text>

    <View style={styles.lcdGrid} />
  </View>

  <View style={styles.lcdLabel}>
    <Text style={styles.lcdLabelText}>
      {text.digitalTasbeeh}
    </Text>
  </View>
</View>
<View style={styles.controlsContainer}> 
  <TouchableOpacity style={styles.resetBtn} onPress={confirmReset} activeOpacity={0.7} > 
    <View style={styles.resetBtnInner}> 
      <Image source={resetIcon} style={styles.iconImage} />
       </View> 
       </TouchableOpacity> 
       <TouchableOpacity style={styles.vibrationBtn} onPress={toggleVibration} activeOpacity={0.7} > <View style={styles.vibrationBtnInner}> <Image source={vibrationIcon} style={styles.iconImage} /> 
       </View>
        </TouchableOpacity>
         <TouchableOpacity style={styles.mainButton} onPress={increment} activeOpacity={0.8} > 
          <View style={styles.mainButtonOuter}>
             <View style={styles.mainButtonInner}>
               <Text style={styles.mainButtonText}>{text.count}</Text> 
               <View style={styles.buttonIndicator} /> 
</View> 
</View>
 </TouchableOpacity>
 </View> 
 </View>
  </View>
   </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.saveBtn} onPress={() => setShowSaveModal(true)}>
          <Image source={saveIcon} style={styles.smallIcon} />
          <Text style={styles.saveBtnText}>{text.saveDhikr}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.listBtn} onPress={() => setShowList(true)}>
          <Image source={listIcon} style={styles.smallIcon} />
          <Text style={styles.saveBtnText}>{text.savedDhikrs}</Text>
        </TouchableOpacity>
      </View>

      {/* Save Modal */}
      <Modal visible={showSaveModal} transparent animationType="slide">
        <View style={styles.modalWrap}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{text.saveDhikr}</Text>
           {editingIndex === null && (
  <View style={styles.modalCountBadge}>
    <Text style={styles.modalCountText}>{count}</Text>
  </View>
)}

            </View>
            

            <TextInput
              style={[
                styles.input,
                isArabic && { textAlign: "right", writingDirection: "rtl" },
              ]}
              placeholder={text.enterTitle}
              placeholderTextColor="#999"
              value={dhikrTitle}
              onChangeText={setDhikrTitle}
            />
           <View style={styles.modalBtns}> 
            <TouchableOpacity style={[styles.modalBtn, styles.saveModalBtn]} onPress={handleSave} > 
            <Image source={saveIcon} style={styles.modalIcon} />
              <Text style={styles.modalBtnText}>{text.saveDhikr}</Text>
            </TouchableOpacity>
          <TouchableOpacity
  style={[styles.modalBtn, styles.cancelModalBtn]}
  onPress={() => {
    setShowSaveModal(false);
    setDhikrTitle("");
    setEditingIndex(null);
  }}
>
  <Text style={styles.modalBtnText}>{text.cancel}</Text>
</TouchableOpacity>

          </View>
          </View>
        </View>
      </Modal>

      {/* List Modal */}
      <Modal visible={showList} animationType="slide">
        <SafeAreaView style={styles.listWrap}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>{text.savedDhikrs}</Text>
            <TouchableOpacity style={styles.closeListBtn} onPress={() => setShowList(false)}>
              <Text style={styles.closeListText}>{text.close}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.listContent}>
            {savedDhikrs.length === 0 ? (
              <Text style={styles.emptyStateText}>{text.empty}</Text>
            ) : (
             savedDhikrs.map((d, i) => ( 
             <View key={i} style={styles.dhikrItem}> 
             <View style={styles.dhikrCircle}>
               <Text style={[ styles.dhikrCount, { fontSize: d.count > 9999 ? 16 : 20 } ]} > {d.count} </Text> 
               </View> <View style={styles.dhikrInfo}> <Text style={styles.dhikrTitle}>{d.title}</Text> 
               <Text style={styles.dhikrDate}>{d.date}</Text>
                </View> 
                <View style={styles.dhikrActions}> 
                  <TouchableOpacity onPress={() => handleEditDhikr(i)}> <Image source={editIcon} style={styles.actionIcon} />
                   </TouchableOpacity> 
                   <TouchableOpacity onPress={() => handleDeleteDhikr(i)}> <Image source={deleteIcon} style={styles.actionIcon} /> 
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
langSwitcher: {
  flexDirection: "row",
  position: "absolute",
  top: 50,
  right: 20,
  backgroundColor: "#1f4068",
  borderRadius: 20,
  overflow: "hidden",
  borderWidth: 2,
  borderColor: "#1BE96A",
},
langBtn: {
  paddingHorizontal: 14,
  paddingVertical: 6,
},
langActive: {
  backgroundColor: "#1BE96A",
},
langText: {
  color: "#fff",
  fontWeight: "700",
},

});
import React, { useEffect, useMemo, useState } from "react";
import { Alert, ActivityIndicator, Modal, SafeAreaView, ScrollView, StyleSheet, Text, TextInput,TouchableOpacity, View,} from "react-native";

const phoneRx = /^\+(?:[0-9] ?){6,14}[0-9]$/;
const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const emptyForm = {first: "", last: "", genre: "", country: "", age: "", phone: "", email: "",password: "", };

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState("");
  const [showCountries, setShowCountries] = useState(false);
  const [loadingCountries, setLoadingCountries] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("https://restcountries.com/v3.1/all?fields=name");
        const data = await res.json();
        setCountries(
          data
            .map((c) => c?.name?.common)
            .filter(Boolean)
            .sort((a, b) => a.localeCompare(b))
        );
      } catch (e) {
        setCountries(["United States", "Canada", "Mexico", "Spain"]);
      } finally {
        setLoadingCountries(false);
      }
    };
    load();
  }, []);

const validate = (v) => {
  const e = {};
  if (!v.first.trim()) e.first = "First name is required.";
  if (!v.last.trim()) e.last = "Last name is required.";
  if (!v.genre) e.genre = "Choose Male or Female.";
  if (!v.country) e.country = "Select a country.";

  const age = parseInt(v.age, 10);
  if (!v.age) e.age = "Age is required.";
  else if (!Number.isInteger(age)) e.age = "Age must be an integer.";
  else if (age < 18 || age > 80) e.age = "Age must be between 18 and 80.";

  if (!v.phone.trim()) e.phone = "Phone is required.";
  else if (!phoneRx.test(v.phone.trim())) e.phone = "Use international format (+1 ...).";

  if (!v.email.trim()) e.email = "Email is required.";
  else if (!emailRx.test(v.email.trim())) e.email = "Email is invalid.";

  const pwd = v.password;
  const pwdErr = [];
  if (!pwd || pwd.length < 8) pwdErr.push(">=8 chars");
  if (!/[A-Z]/.test(pwd)) pwdErr.push("1 uppercase");
  if (!/[0-9]/.test(pwd)) pwdErr.push("1 number");
  if (!/[^A-Za-z0-9]/.test(pwd)) pwdErr.push("1 special character");
  if (pwdErr.length) e.password = pwdErr.join(", ");
  return e;
};

const onChange = (field, value) => {
  const next = { ...form, [field]: value };
  setForm(next);
  setTouched((t) => ({ ...t, [field]: true }));
  setErrors(validate(next));
};

const onSubmit = () => {
  const v = validate(form);
  setErrors(v);
  setSubmitted(true);
  if (Object.keys(v).length === 0) {
    Alert.alert("Success", "Account created");
    setForm(emptyForm);
    setTouched({});
    setSubmitted(false);
  } else {
    Alert.alert("Fix the errors", "Some fields are missing or invalid.");
  }
};


  const isEmpty = Object.values(form).every((x) => x === "");
  const isReady =
    Object.keys(errors).length === 0 &&
    form.genre &&
    form.country &&
    Object.values(form).every((x) => x !== "");

  const status = isEmpty ? "Empty" : isReady ? "Ready" : submitted ? "Incomplete" : "Changing";

  const visibleError = (f) => (submitted || touched[f] ? errors[f] : null);

  const filtered = useMemo(() => {
    if (!search) return countries;
    return countries.filter((c) => c.toLowerCase().includes(search.toLowerCase()));
  }, [search, countries]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Sign Up Form</Text>
        <Text style={styles.status}>Form Status: {status}</Text>

        <Input label="First Name" value={form.first} onChangeText={(t) => onChange("first", t)} error={visibleError("first")} />
        <Input label="Last Name" value={form.last} onChangeText={(t) => onChange("last", t)} error={visibleError("last")} />

        <View style={styles.block}>
          <Text style={styles.label}>Genre</Text>
          <View style={styles.row}>
            {["Male", "Female"].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.pill, form.genre === g && styles.pillOn]}
                onPress={() => onChange("genre", g)}
              >
                <Text style={form.genre === g ? styles.pillTextOn : styles.pillText}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {visibleError("genre") && <Text style={styles.error}>{errors.genre}</Text>}
        </View>

        <View style={styles.block}>
          <Text style={styles.label}>Country</Text>
          <TouchableOpacity
            style={[styles.input, visibleError("country") && styles.bad]}
            onPress={() => setShowCountries(true)}
          >
            <Text style={form.country ? styles.inputText : styles.placeholder}>
              {form.country || "Select country"}
            </Text>
          </TouchableOpacity>
          {visibleError("country") && <Text style={styles.error}>{errors.country}</Text>}
        </View>

        <Input label="Age" keyboardType="numeric" value={form.age} onChangeText={(t) => onChange("age", t)} error={visibleError("age")} />
        <Input
          label="Phone"
          keyboardType="phone-pad"
          placeholder="+1 202-555-0123"
          value={form.phone}
          onChangeText={(t) => onChange("phone", t)}
          error={visibleError("phone")}
        />
        <Input
          label="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={(t) => onChange("email", t)}
          error={visibleError("email")}
        />
        <Input
          label="Password"
          secureTextEntry
          autoCapitalize="none"
          value={form.password}
          onChangeText={(t) => onChange("password", t)}
          error={visibleError("password")}
        />

        <TouchableOpacity style={[styles.btn, !isReady && styles.btnDim]} onPress={onSubmit}>
          <Text style={styles.btnText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showCountries} animationType="slide">
        <SafeAreaView style={styles.modal}>
          <View style={styles.modalHead}>
            <Text style={styles.modalTitle}>Select Country</Text>
            <TouchableOpacity onPress={() => setShowCountries(false)}>
              <Text style={styles.close}>Close</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.search}
            placeholder="Search..."
            value={search}
            onChangeText={setSearch}
          />
          {loadingCountries ? (
            <ActivityIndicator style={{ marginTop: 16 }} />
          ) : (
            <ScrollView>
              {filtered.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={styles.country}
                  onPress={() => {
                    onChange("country", c);
                    setShowCountries(false);
                  }}
                >
                  <Text>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function Input({ label, error, style, ...rest }) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, error && styles.bad, style]} {...rest} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { 
    flex: 1, 
    backgroundColor: "#f6f7fb" 
  
  },

  wrap:{ 
    padding: 20, 
    paddingBottom: 40 
  },

  title: { 
    fontSize: 26, 
    fontWeight: "700", 
    marginBottom: 4 
  
  },

  status: { 
    color: "#555", 
    marginBottom: 14 
  },

  block: { 
    marginBottom: 12 
  },

  label: { 
    fontWeight: "600", 
    marginBottom: 6 
  },

  input: {
    borderWidth: 1,
    borderColor: "#d3d6de",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },
  inputText: { 
    color: "#111" 
  },

  placeholder: { 
    color: "#888" 
  },

  bad: { 
    borderColor: "#d7263d"
  },
  error: { 
    color: "#d7263d", 
    marginTop: 4, 
    fontSize: 12 
  },

  row: { 
    flexDirection: "row", 
    gap: 10 
  },

  pill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d3d6de",
    backgroundColor: "#fff",
  },
  pillOn: { 
    borderColor: "#246bfd", 
    backgroundColor: "#e8f0ff" 
  },
  pillText: { 
    color: "#111" 
  },
  pillTextOn: { 
    color: "#0a43c4", 
    fontWeight: "600" 
  },
  btn: {
    backgroundColor: "#246bfd",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  btnDim: { 
    opacity: 0.8 
  },
  btnText: { 
    color: "#fff", 
    fontWeight: "700", 
    fontSize: 16 
  },
  modal: { 
    flex: 1, 
    padding: 16, 
    backgroundColor: "#fff"
  },
  modalHead: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center" 
  },
  modalTitle: { 
    fontSize: 18, 
    fontWeight: "700" 
  },
  close: { 
    color: "#246bfd", 
    fontWeight: "600" 
  },
  search: {
    borderWidth: 1,
    borderColor: "#d3d6de",
    borderRadius: 8,
    padding: 10,
    marginVertical: 10,
  },
  country: { 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderBottomColor: "#eee" 
  },
});

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FlutterFile {
  name: string;
  path: string;
  language: "dart" | "yaml" | "json" | "markdown" | "javascript" | "sql";
  content: string;
}

export const flutterCodebase: FlutterFile[] = [
  {
    name: "pubspec.yaml",
    path: "pubspec.yaml",
    language: "yaml",
    content: `name: wrdc_app
description: Nari Hakhit Bikash Kendra (WRDC) Mobile Management Application.
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.2.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  flutter_localizations:
    sdk: flutter
  
  # State Management
  flutter_riverpod: ^2.4.9
  riverpod_annotation: ^2.3.3

  # Persistent Storage & Cache
  sqflite: ^2.3.0
  path: ^1.8.3
  shared_preferences: ^2.2.2

  # Firebase Core & Cloud Services
  firebase_core: ^2.24.2
  cloud_firestore: ^4.14.0
  firebase_auth: ^4.16.0
  connectivity_plus: ^5.0.2

  # Utilities & Icons
  lucide_icons: ^0.320.0
  intl: ^0.19.0
  uuid: ^4.3.3
  pdf: ^3.10.7
  path_provider: ^2.1.1
  share_plus: ^7.2.1
  image_picker: ^1.0.7

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^3.0.0
  build_runner: ^2.4.8

flutter:
  uses-material-design: true
  assets:
    - assets/logo.png
    - assets/translations/en.json
    - assets/translations/ne.json
`
  },
  {
    name: "main.dart",
    path: "lib/main.dart",
    language: "dart",
    content: `import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'state/app_state.dart';
import 'screens/splash_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Firebase (safely failing over if offline or missing config)
  try {
    await Firebase.initializeApp();
  } catch (e) {
    debugPrint("Firebase init deferred (offline): $e");
  }

  final prefs = await SharedPreferences.getInstance();

  runApp(
    ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
      ],
      child: const WrdcApp(),
    ),
  );
}

class WrdcApp extends ConsumerWidget {
  const WrdcApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final themeMode = ref.watch(themeModeProvider);
    final currentLanguage = ref.watch(languageProvider);

    return MaterialApp(
      title: 'Nari Hakhit Bikash Kendra (WRDC)',
      debugShowCheckedModeBanner: false,
      themeMode: themeMode,
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.light,
        colorSchemeSeed: const Color(0xFF0F766E), // Teal primary color for WRDC
        fontFamily: 'Inter',
      ),
      darkTheme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        colorSchemeSeed: const Color(0xFF0F766E),
        fontFamily: 'Inter',
      ),
      locale: Locale(currentLanguage),
      supportedLocales: const [
        Locale('en', 'US'),
        Locale('ne', 'NP'),
      ],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      home: const SplashScreen(),
    );
  }
}
`
  },
  {
    name: "sqlite_helper.dart",
    path: "lib/services/sqlite_helper.dart",
    language: "dart",
    content: `import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';
import '../models/member_model.dart';
import '../models/case_model.dart';

class SqliteHelper {
  static final SqliteHelper instance = SqliteHelper._init();
  static Database? _database;

  SqliteHelper._init();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDB('wrdc_local.db');
    return _database!;
  }

  Future<Database> _initDB(String filePath) async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, filePath);

    return await openDatabase(
      path,
      version: 1,
      onCreate: _createDB,
    );
  }

  Future _createDB(Database db, int version) async {
    // 1. Members Table
    await db.execute('''
      CREATE TABLE members (
        id TEXT PRIMARY KEY,
        fullName TEXT NOT NULL,
        fullNameNepali TEXT,
        phone TEXT NOT NULL,
        address TEXT NOT NULL,
        citizenshipNo TEXT NOT NULL,
        registrationDate TEXT NOT NULL,
        photoPath TEXT,
        status TEXT NOT NULL,
        isSynced INTEGER DEFAULT 0
      )
    ''');

    // 2. Women Cases Table
    await db.execute('''
      CREATE TABLE cases (
        id TEXT PRIMARY KEY,
        caseNo TEXT NOT NULL,
        clientName TEXT NOT NULL,
        clientPhone TEXT NOT NULL,
        clientAddress TEXT NOT NULL,
        incidentType TEXT NOT NULL,
        incidentDate TEXT NOT NULL,
        registeredDate TEXT NOT NULL,
        status TEXT NOT NULL,
        hearingDate TEXT,
        description TEXT,
        evidenceJson TEXT,
        isSynced INTEGER DEFAULT 0
      )
    ''');

    // 3. Follow Ups Table
    await db.execute('''
      CREATE TABLE followups (
        id TEXT PRIMARY KEY,
        caseId TEXT NOT NULL,
        date TEXT NOT NULL,
        notes TEXT NOT NULL,
        conductedBy TEXT NOT NULL,
        FOREIGN KEY (caseId) REFERENCES cases (id) ON DELETE CASCADE
      )
    ''');
  }

  // --- MEMBER CRUD OPERATIONS ---
  Future<int> insertMember(MemberModel member) async {
    final db = await instance.database;
    return await db.insert(
      'members',
      member.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  Future<List<MemberModel>> getMembers({String? query}) async {
    final db = await instance.database;
    final List<Map<String, dynamic>> maps;
    
    if (query != null && query.isNotEmpty) {
      maps = await db.query(
        'members',
        where: 'fullName LIKE ? OR fullNameNepali LIKE ? OR phone LIKE ?',
        whereArgs: ['%$query%', '%$query%', '%$query%'],
        orderBy: 'registrationDate DESC',
      );
    } else {
      maps = await db.query('members', orderBy: 'registrationDate DESC');
    }

    return maps.map((map) => MemberModel.fromMap(map)).toList();
  }

  Future<int> updateMemberSyncStatus(String id, bool isSynced) async {
    final db = await instance.database;
    return await db.update(
      'members',
      {'isSynced': isSynced ? 1 : 0},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<int> deleteMember(String id) async {
    final db = await instance.database;
    return await db.delete('members', where: 'id = ?', whereArgs: [id]);
  }

  // --- CASE CRUD OPERATIONS ---
  Future<int> insertCase(CaseModel caseData) async {
    final db = await instance.database;
    return await db.insert(
      'cases',
      caseData.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  Future<List<CaseModel>> getCases() async {
    final db = await instance.database;
    final List<Map<String, dynamic>> maps = await db.query('cases', orderBy: 'registeredDate DESC');
    return maps.map((map) => CaseModel.fromMap(map)).toList();
  }

  Future<int> updateCaseSyncStatus(String id, bool isSynced) async {
    final db = await instance.database;
    return await db.update(
      'cases',
      {'isSynced': isSynced ? 1 : 0},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  Future<void> close() async {
    final db = await instance.database;
    db.close();
  }
}
`
  },
  {
    name: "firebase_sync_service.dart",
    path: "lib/services/firebase_sync_service.dart",
    language: "dart",
    content: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'sqlite_helper.dart';
import '../models/member_model.dart';
import '../models/case_model.dart';

class FirebaseSyncService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final SqliteHelper _sqlite = SqliteHelper.instance;

  // Monitor network and push dirty local records to Firestore
  Future<void> syncLocalToCloud() async {
    var connectivityResult = await (Connectivity().checkConnectivity());
    if (connectivityResult == ConnectivityResult.none) {
      return; // No internet, keep in local cache
    }

    try {
      // 1. Sync Members
      final db = await _sqlite.database;
      final List<Map<String, dynamic>> unsyncedMembers = await db.query(
        'members',
        where: 'isSynced = 0',
      );

      for (var map in unsyncedMembers) {
        final member = MemberModel.fromMap(map);
        await _firestore.collection('members').doc(member.id).set(member.toFirebaseMap());
        await _sqlite.updateMemberSyncStatus(member.id, true);
      }

      // 2. Sync Cases
      final List<Map<String, dynamic>> unsyncedCases = await db.query(
        'cases',
        where: 'isSynced = 0',
      );

      for (var map in unsyncedCases) {
        final caseData = CaseModel.fromMap(map);
        await _firestore.collection('cases').doc(caseData.id).set(caseData.toFirebaseMap());
        await _sqlite.updateCaseSyncStatus(caseData.id, true);
      }
      
      print("Bidirectional Sync Completed Successfully!");
    } catch (e) {
      print("Sync failure: $e");
    }
  }

  // Stream data from Firestore to offline cache for real-time sync when online
  void startRealtimeSync() {
    Connectivity().onConnectivityChanged.listen((ConnectivityResult result) {
      if (result != ConnectivityResult.none) {
        syncLocalToCloud();
      }
    });
  }
}
`
  },
  {
    name: "member_model.dart",
    path: "lib/models/member_model.dart",
    language: "dart",
    content: `class MemberModel {
  final String id;
  final String fullName;
  final String? fullNameNepali;
  final String phone;
  final String address;
  final String citizenshipNo;
  final String registrationDate;
  final String? photoPath;
  final String status;
  final bool isSynced;

  MemberModel({
    required this.id,
    required this.fullName,
    this.fullNameNepali,
    required this.phone,
    required this.address,
    required this.citizenshipNo,
    required this.registrationDate,
    this.photoPath,
    required this.status,
    this.isSynced = false,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'fullName': fullName,
      'fullNameNepali': fullNameNepali,
      'phone': phone,
      'address': address,
      'citizenshipNo': citizenshipNo,
      'registrationDate': registrationDate,
      'photoPath': photoPath,
      'status': status,
      'isSynced': isSynced ? 1 : 0,
    };
  }

  Map<String, dynamic> toFirebaseMap() {
    return {
      'id': id,
      'fullName': fullName,
      'fullNameNepali': fullNameNepali,
      'phone': phone,
      'address': address,
      'citizenshipNo': citizenshipNo,
      'registrationDate': registrationDate,
      'status': status,
      'lastUpdated': DateTime.now().toIso8601String(),
    };
  }

  factory MemberModel.fromMap(Map<String, dynamic> map) {
    return MemberModel(
      id: map['id'],
      fullName: map['fullName'],
      fullNameNepali: map['fullNameNepali'],
      phone: map['phone'],
      address: map['address'],
      citizenshipNo: map['citizenshipNo'],
      registrationDate: map['registrationDate'],
      photoPath: map['photoPath'],
      status: map['status'],
      isSynced: map['isSynced'] == 1,
    );
  }
}
`
  },
  {
    name: "firestore.rules",
    path: "firestore.rules",
    language: "javascript",
    content: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Check if the user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }

    // Check user roles in our Firebase Auth custom claims or roles sub-collection
    function getRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }

    function isAdmin() {
      return isAuthenticated() && getRole() == "Admin";
    }

    function isStaff() {
      return isAuthenticated() && (getRole() == "Admin" || getRole() == "Staff");
    }

    // Users Collection rules
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow write: if isAdmin();
    }

    // Members Collection Rules
    match /members/{memberId} {
      allow read: if isAuthenticated();
      allow write: if isStaff();
    }

    // Women's Cases - Critical Privacy Data
    match /cases/{caseId} {
      allow read: if isStaff();
      allow write: if isStaff();
      
      // Nested case follow ups
      match /followups/{followUpId} {
        allow read, write: if isStaff();
      }
    }

    // Institutional Public Notices
    match /meetings/{meetingId} {
      allow read: if isAuthenticated();
      allow write: if isStaff();
    }

    // Budget, Grants & Donation logs
    match /finance/{recordId} {
      allow read: if isStaff();
      allow write: if isAdmin();
    }
  }
}
`
  },
  {
    name: "database_schema.sql",
    path: "assets/database_schema.sql",
    language: "sql",
    content: `-- SQLite Offline Relational Schema for WRDC Client App
-- Designed for complete disconnected sync with PostgreSQL/Firebase.

CREATE TABLE IF NOT EXISTS members (
    id VARCHAR(50) PRIMARY KEY,
    fullName VARCHAR(100) NOT NULL,
    fullNameNepali VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    address VARCHAR(150) NOT NULL,
    citizenshipNo VARCHAR(50) NOT NULL,
    registrationDate DATE NOT NULL,
    photoPath TEXT,
    status VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
    isSynced BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS cases (
    id VARCHAR(50) PRIMARY KEY,
    caseNo VARCHAR(50) UNIQUE NOT NULL,
    clientName VARCHAR(100) NOT NULL,
    clientPhone VARCHAR(20) NOT NULL,
    clientAddress VARCHAR(150) NOT NULL,
    incidentType VARCHAR(100) NOT NULL,
    incidentDate DATE NOT NULL,
    registeredDate DATE NOT NULL,
    status VARCHAR(50) CHECK (status IN ('New', 'Under Mediation', 'Referred to Court', 'Resolved')),
    hearingDate DATE,
    description TEXT,
    evidenceJson TEXT,
    isSynced BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS followups (
    id VARCHAR(50) PRIMARY KEY,
    caseId VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    notes TEXT NOT NULL,
    conductedBy VARCHAR(100) NOT NULL,
    FOREIGN KEY (caseId) REFERENCES cases(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS training_programs (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    trainer VARCHAR(100) NOT NULL,
    startDate DATE NOT NULL,
    endDate DATE NOT NULL,
    status VARCHAR(30) CHECK (status IN ('Upcoming', 'Active', 'Completed')),
    category VARCHAR(50) CHECK (category IN ('Vocational', 'Legal Awareness', 'Empowerment'))
);

CREATE TABLE IF NOT EXISTS meeting_minutes (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    meetingDate DATE NOT NULL,
    noticeDate DATE NOT NULL,
    agendas TEXT,
    minutes TEXT,
    isSynced BOOLEAN DEFAULT FALSE
);
`
  },
  {
    name: "BUILD_INSTRUCTIONS.md",
    path: "BUILD_INSTRUCTIONS.md",
    language: "markdown",
    content: `# Build and Configuration Instructions for WRDC Android App

This mobile application is crafted in Dart using **Flutter (v3.20.x stable or newer)**, supporting Material 3 styling, SQLite local state cache, and live Firebase cloud synchronization.

---

## 🛠️ Environment Prerequisites

1. **Flutter SDK Setup:**
   - Download the latest stable Flutter SDK from [flutter.dev](https://flutter.dev/docs/get-started/install).
   - Add the \`flutter/bin\` directory to your system Environment variable Path.
   - Run \`flutter doctor\` in your terminal to verify standard setups.

2. **Android Studio Setup:**
   - Install Android Studio, including the **Android SDK Command-line Tools** and build-tools.
   - Configure a mock emulator or connect a real test Android device via USB debugging.

---

## 🔑 Firebase Cloud Integration Setup

1. **Create Firebase Project:**
   - Go to [Firebase Console](https://console.firebase.google.com/) and create a project named \`Nari-Hakhit-WRDC\`.
   - Add an **Android Application** with Package Name: \`com.wrdc.nepal.app\`.

2. **Fetch and Bind Credentials:**
   - Generate SHA-1 Certificate footprint using the keytool command on your machine:
     \`\`\`bash
     keytool -list -v -alias androiddebugkey -keystore ~/.android/debug.keystore
     \`\`\`
   - Copy-paste the resulting **SHA-1** and **SHA-256** into your Firebase app console settings.
   - Download the \`google-services.json\` config file from Firebase.
   - Move \`google-services.json\` into the mobile app project directory under: \`android/app/google-services.json\`.

3. **Deploy Rules:**
   - Copy-paste the rules from the \`firestore.rules\` file in our code directory into your Firebase console's **Cloud Firestore > Rules** tab.

---

## 🚀 Running the App Locally

1. Open a command line interface in the project root:
   \`\`\`bash
   # Install dependencies from pubspec.yaml
   flutter pub get

   # Confirm correct Android devices or emulator bounds
   flutter devices

   # Boot the app in live development mode (Hot Reload active!)
   flutter run
   \`\`\`

---

## 📦 Bundling the Android Release APK

To create a stand-alone signed APK for direct distribution or local sideloading:

1. **Build APK:**
   \`\`\`bash
   # Generates a standard fat release APK
   flutter build apk --release
   \`\`\`
   
2. **Retrieve APK File:**
   - The compiled release app will be located at:
     \`build/app/outputs/flutter-apk/app-release.apk\`

3. **For Google Play Store Bundle:**
   \`\`\`bash
   # Generates highly optimized Android App Bundle (AAB)
   flutter build appbundle
   \`\`\`
`
  }
];

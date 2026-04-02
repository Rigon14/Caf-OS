# CaféOS UI Wireframes & UX Design

## 🎯 Design Principles

- **Speed First**: Maximum 2 taps for common actions
- **Large Touch Targets**: Minimum 44px for finger-friendly interaction
- **Visual Hierarchy**: Clear status indicators and priority colors
- **Context Awareness**: Show relevant information based on user role
- **Offline Resilience**: Clear indicators when offline/syncing

## 📱 Waiter App Wireframes

### 1. Login Screen
```
┌─────────────────────────┐
│    ☕ CaféOS Login      │
├─────────────────────────┤
│                         │
│   [  PIN  KEYPAD  ]     │
│                         │
│   ┌─┐ ┌─┐ ┌─┐ ┌─┐      │
│   │1│ │2│ │3│ │⌫│      │
│   └─┘ └─┘ └─┘ └─┘      │
│   ┌─┐ ┌─┐ ┌─┐ ┌─┐      │
│   │4│ │5│ │6│ │0│      │
│   └─┘ └─┘ └─┘ └─┘      │
│   ┌─┐ ┌─┐ ┌─┐          │
│   │7│ │8│ │9│          │
│   └─┘ └─┘ └─┘          │
│                         │
│   Entered: ●●●●●        │
│                         │
│  [   LOGIN   ]  [HELP]  │
└─────────────────────────┘
```

### 2. Floor Plan View (Main Dashboard)
```
┌─────────────────────────────────────────────┐
│ ☕ CaféOS │ Sarah W. │ 10:24 AM │ [🔔3] [≡] │
├─────────────────────────────────────────────┤
│                                             │
│  FLOOR PLAN - Indoor Section               │
│                                             │
│  ┌─────┐     ┌─────┐     ┌─────┐          │
│  │  1  │     │  2  │     │  3  │          │
│  │ ✅  │     │ 👥  │     │ 🍽️ │          │
│  │FREE │     │ 4/4 │     │READY│          │
│  └─────┘     └─────┘     └─────┘          │
│                                             │
│  ┌─────┐     ┌─────┐     ┌─────┐          │
│  │  4  │     │  5  │     │  6  │          │
│  │ 🧹  │     │ 👥  │     │ ⏰  │          │
│  │CLEAN│     │ 2/6 │     │RES. │          │
│  └─────┘     └─────┘     └─────┘          │
│                                             │
│  ┌─────┐     ┌─────┐                      │
│  │  7  │     │  8  │                      │
│  │ ✅  │     │ ✅  │                      │
│  │FREE │     │FREE │                      │
│  └─────┘     └─────┘                      │
│                                             │
├─────────────────────────────────────────────┤
│ [🏠 FLOOR] [📋 ORDERS] [💰 PAY] [📊 STATS] │
└─────────────────────────────────────────────┘

Status Legend:
✅ FREE    👥 OCCUPIED   🍽️ ORDER READY   
🧹 CLEANING   ⏰ RESERVED   ❌ OUT OF ORDER
```

### 3. Table Details & Order Creation
```
┌─────────────────────────────────────────────┐
│ ← Table 5 │ Party: 4 │ 10:24 AM │ [🔔] [≡] │
├─────────────────────────────────────────────┤
│                                             │
│  QUICK ACTIONS                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │   NEW    │ │   VIEW   │ │   PAY     │   │
│  │  ORDER   │ │  ORDERS  │ │   BILL    │   │
│  └──────────┘ └──────────┘ └──────────┘   │
│                                             │
│  CURRENT ORDERS                             │
│  ┌─────────────────────────────────────────┤
│  │ Order #CF001 │ 10:15 AM │ PREPARING 🔄 │
│  │ • 2x Cappuccino (Oat Milk)             │
│  │ • 1x Croissant                          │
│  │ • 1x Orange Juice                       │
│  │ Total: $18.50          │ [VIEW] [EDIT]  │
│  ├─────────────────────────────────────────┤
│  │ Order #CF002 │ 10:22 AM │ READY ✅      │
│  │ • 1x Espresso                           │
│  │ Total: $3.50           │ [SERVE][VIEW]  │
│  └─────────────────────────────────────────┘
│                                             │
│  CUSTOMER NOTES                             │
│  ┌─────────────────────────────────────────┐
│  │ "Birthday celebration table - VIP       │
│  │  service requested"                     │
│  └─────────────────────────────────────────┘
│                                             │
├─────────────────────────────────────────────┤
│ [🏠 FLOOR] [📋 ORDERS] [💰 PAY] [📊 STATS] │
└─────────────────────────────────────────────┘
```

### 4. Menu Selection & Order Builder
```
┌─────────────────────────────────────────────┐
│ ← Order Builder │ Table 5 │ Items: 3 │ $12 │
├─────────────────────────────────────────────┤
│                                             │
│ CATEGORIES                                  │
│ ┌─────┐┌─────┐┌─────┐┌─────┐┌─────┐┌─────┐ │
│ │ ☕  ││ 🥐  ││ 🍰  ││ 🥤  ││ 🍔  ││ 🍜  │ │
│ │COFFE││PASTRY│CAKE ││DRINK││MEAL ││SOUP │ │
│ └─────┘└─────┘└─────┘└─────┘└─────┘└─────┘ │
│                                             │
│ COFFEE                                      │
│ ┌─────────────────┐ ┌─────────────────┐   │
│ │   CAPPUCCINO    │ │    ESPRESSO     │   │
│ │     $4.50       │ │     $3.50       │   │
│ │                 │ │                 │   │
│ │    [+ ADD]      │ │    [+ ADD]      │   │
│ └─────────────────┘ └─────────────────┘   │
│                                             │
│ ┌─────────────────┐ ┌─────────────────┐   │
│ │     LATTE       │ │   AMERICANO     │   │
│ │     $4.00       │ │     $3.00       │   │
│ │                 │ │                 │   │
│ │    [+ ADD]      │ │    [+ ADD]      │   │
│ └─────────────────┘ └─────────────────┘   │
│                                             │
│ CURRENT ORDER           │ ┌─────────────┐ │
│ • 1x Cappuccino         │ │   SEND TO   │ │
│ • 1x Croissant          │ │   KITCHEN   │ │
│ • 1x Orange Juice       │ │             │ │
│ Total: $12.50          │ │   $12.50    │ │
│                         │ └─────────────┘ │
├─────────────────────────────────────────────┤
│ [← BACK] [🗑️ CLEAR] [👁️ PREVIEW] [✅ SEND] │
└─────────────────────────────────────────────┘
```

### 5. Item Customization Modal
```
┌─────────────────────────────────────────────┐
│           CAPPUCCINO CUSTOMIZATION          │
├─────────────────────────────────────────────┤
│                                             │
│  SIZE (Required)                            │
│  ○ Small (+$0.00)  ● Medium (+$0.50)       │
│  ○ Large (+$1.00)                           │
│                                             │
│  MILK TYPE (Optional)                       │
│  ● Whole Milk     ○ Oat Milk (+$0.60)      │
│  ○ Almond Milk (+$0.50)  ○ Soy Milk (+$0.50) │
│  ○ Skim Milk      ○ Coconut Milk (+$0.60)  │
│                                             │
│  SHOTS (Optional)                           │
│  ○ Regular (2)  ○ Extra (+$0.75)           │
│  ○ Decaf       ○ Half Caff                 │
│                                             │
│  SWEETENER (Optional)                       │
│  ● No Sugar    ○ 1 Sugar   ○ 2 Sugar       │
│  ○ Honey (+$0.25)  ○ Stevia  ○ Agave (+$0.30) │
│                                             │
│  TEMPERATURE                                │
│  ○ Extra Hot  ● Hot  ○ Warm  ○ Iced (+$0.00) │
│                                             │
│  SPECIAL INSTRUCTIONS                       │
│  ┌─────────────────────────────────────────┐ │
│  │ Extra foam, no cinnamon                 │ │
│  └─────────────────────────────────────────┘ │
│                                             │
│  QUANTITY: [−] 2 [+]                        │
│                                             │
│  Total: $10.00 (2x $5.00)                  │
│                                             │
├─────────────────────────────────────────────┤
│     [CANCEL]              [ADD TO ORDER]    │
└─────────────────────────────────────────────┘
```

## 🖥️ Kitchen Display Wireframes

### 6. Kitchen Dashboard
```
┌─────────────────────────────────────────────────────────────────┐
│ 🍳 KITCHEN DISPLAY │ 10:24 AM │ Orders: 8 │ Avg Time: 12min    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PRIORITY QUEUE                          │  READY TO SERVE     │
│  ┌─────────────────┐┌─────────────────┐ │ ┌─────────────────┐ │
│  │ 🔴 CF003 │T:12  ││ 🟠 CF001 │T:8   │ │ │ ✅ CF002 │T:2   │ │
│  │    Table 3      ││    Table 5      │ │ │    Table 4      │ │
│  │ ⏰ 15+ MIN      ││ ⏰ 10 MIN       │ │ │ ⏰ READY        │ │
│  │                 ││                 │ │ │                 │ │
│  │ • 2x Latte      ││ • 2x Cappuccino │ │ │ • 1x Espresso   │ │
│  │ • 1x Sandwich   ││   (Oat Milk)    │ │ │                 │ │
│  │ • 2x Croissant  ││ • 1x Croissant  │ │ │[CALL WAITER]    │ │
│  │                 ││ • 1x OJ         │ │ │                 │ │
│  │[START] [DETAILS]││[DETAILS] [DONE] │ │ └─────────────────┘ │
│  └─────────────────┘└─────────────────┘ │                     │
│                                         │  ┌─────────────────┐ │
│  ┌─────────────────┐┌─────────────────┐ │ │ ✅ CF004 │T:5   │ │
│  │ 🟡 CF005 │T:3   ││ 🟢 CF006 │T:1   │ │ │    Table 7      │ │
│  │    Table 1      ││    Table 8      │ │ │ ⏰ READY        │ │
│  │ ⏰ 5 MIN        ││ ⏰ 2 MIN        │ │ │                 │ │
│  │                 ││                 │ │ │ • 1x Americano  │ │
│  │ • 3x Americano  ││ • 1x Latte      │ │ │ • 1x Muffin     │ │
│  │ • 1x Muffin     ││ • 2x Toast      │ │ │                 │ │
│  │                 ││                 │ │ │[CALL WAITER]    │ │
│  │[START] [DETAILS]││[DETAILS] [DONE] │ │ └─────────────────┘ │
│  └─────────────────┘└─────────────────┘ │                     │
│                                         │                     │
├─────────────────────────────────────────┼─────────────────────┤
│ 🔴 URGENT │ 🟠 HIGH │ 🟡 NORMAL │ 🟢 LOW │ [⚙️] [📊] [🔄]    │
└─────────────────────────────────────────────────────────────────┘

Status Colors:
🔴 URGENT (>15 min)  🟠 HIGH (>10 min)  
🟡 NORMAL (<10 min)  🟢 LOW (<5 min)  ✅ READY
```

## 💻 Manager Web Dashboard

### 7. Analytics Overview
```
┌─────────────────────────────────────────────────────────────────┐
│ 📊 CaféOS Manager │ Dashboard │ Today │ [Settings] [Logout]     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ TODAY'S SUMMARY                                                │
│ ┌──────────────┐┌──────────────┐┌──────────────┐┌────────────┐ │
│ │   REVENUE    ││   ORDERS     ││   CUSTOMERS  ││  AVG ORDER │ │
│ │   $1,247     ││      87      ││     156      ││   $14.35   │ │
│ │   ↗️ +12%    ││   ↗️ +8%     ││   ↗️ +15%    ││  ↘️ -3%    │ │
│ └──────────────┘└──────────────┘└──────────────┘└────────────┘ │
│                                                                 │
│ REAL-TIME STATUS                                               │
│ ┌──────────────┐┌──────────────┐┌──────────────┐┌────────────┐ │
│ │ ACTIVE ORDERS││   TABLES     ││  STAFF ON    ││ PREP TIME  │ │
│ │      12      ││   8/12       ││      6       ││   8 min    │ │
│ │              ││   OCCUPIED   ││              ││   AVERAGE  │ │
│ └──────────────┘└──────────────┘└──────────────┘└────────────┘ │
│                                                                 │
│ SALES CHART                    │ TOP ITEMS TODAY                │
│ ┌─────────────────────────────┐│┌─────────────────────────────┐ │
│ │ Revenue by Hour             │││ 1. Cappuccino        34 sold│ │
│ │  $                          │││ 2. Americano         28 sold│ │
│ │ 200┤                       ●│││ 3. Croissant         22 sold│ │
│ │ 150┤        ●               │││ 4. Latte             19 sold│ │
│ │ 100┤      ●   ●           ● │││ 5. Espresso          15 sold│ │
│ │  50┤    ●       ●       ● │ │││                             │ │
│ │   0└─────────────────────── ││└─────────────────────────────┘ │
│ │   8  9 10 11 12  1  2  3 PM││                               │ │
│ └─────────────────────────────┘│                               │
│                                                                 │
│ ALERTS & NOTIFICATIONS                                         │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ⚠️  Low Stock: Oat Milk (2 cartons left)                   │ │
│ │ ⚠️  Table 5 waiting >20 min for order CF003                │ │
│ │ ℹ️   Sarah W. clocked in at 8:00 AM                        │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│[📊 DASHBOARD][📋 ORDERS][👥 STAFF][📦 INVENTORY][⚙️ SETTINGS] │
└─────────────────────────────────────────────────────────────────┘
```

## 🎨 Design System

### Color Palette
```
PRIMARY COLORS:
- Coffee Brown: #6F4E37 (Brand/Headers)
- Cream:       #F5F5DC (Background)
- Gold:        #DAA520 (Accents/CTA)

STATUS COLORS:
- Red:         #DC3545 (Urgent/Error)
- Orange:      #FD7E14 (Warning/High)
- Yellow:      #FFC107 (Normal/Caution)
- Green:       #28A745 (Success/Low)
- Blue:        #007BFF (Info/Processing)
- Gray:        #6C757D (Disabled/Secondary)

TEXT COLORS:
- Dark:        #212529 (Primary text)
- Medium:      #6C757D (Secondary text)
- Light:       #ADB5BD (Placeholder text)
- White:       #FFFFFF (Inverted text)
```

### Typography Scale
```
HEADINGS:
- H1: 32px Bold (Page titles)
- H2: 24px Bold (Section headers)
- H3: 20px Bold (Card headers)

BODY TEXT:
- Large:   16px Regular (Primary content)
- Medium:  14px Regular (Secondary content)
- Small:   12px Regular (Labels/timestamps)

BUTTONS:
- Primary: 16px Bold (Main actions)
- Secondary: 14px Medium (Secondary actions)
```

### Component Standards
```
BUTTONS:
- Height: 48px minimum (44px for secondary)
- Border Radius: 8px
- Padding: 12px 24px

CARDS:
- Border Radius: 12px
- Shadow: 0 2px 8px rgba(0,0,0,0.1)
- Padding: 16px

INPUTS:
- Height: 44px
- Border: 1px solid #E9ECEF
- Border Radius: 8px
- Focus: 2px solid #007BFF
```
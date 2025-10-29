# Knowledge (Document Stores) Dialog - Code Location

## 🎯 Overview
This dialog allows agents to configure knowledge bases from document stores.

---

## 📍 **1. WHERE IS THE DIALOG CODE?**

### **Main Component: ArrayRenderer.jsx**
**Location:** `packages/ui/src/ui-component/array/ArrayRenderer.jsx`

**This is the component that renders your dialog!**

**Key Code (Lines 180-282):**
```javascript
// Renders each array item (each knowledge base entry)
{arrayItems.map((itemValues, index) => {
    const itemData = {
        ...data,
        inputs: itemValues,
        inputParams: itemParameters[index] || []
    }

    return (
        <Box
            sx={{
                p: 2,           // Padding
                mt: 2,          // Margin top
                mb: 1,          // Margin bottom
                border: 1,
                borderColor: theme.palette.grey[900] + 25,
                borderRadius: 2,  // Rounded corners
                position: 'relative'
            }}
        >
            {/* Delete button */}
            <IconButton onClick={() => handleDeleteItem(index)}>
                <IconTrash />
            </IconButton>

            {/* Render all input fields for this array item */}
            {itemParameters[index]?.map((inputParam, inputIndex) => (
                <NodeInputHandler
                    key={inputIndex}
                    inputParam={inputParam}
                    data={itemData}
                    disabled={disabled}
                />
            ))}
        </Box>
    )
})}

// Add button
<Button
    variant='outlined'
    startIcon={<IconPlus />}
    onClick={handleAddItem}
>
    Add {inputParam.label}
</Button>
```

---

### **Backend Schema Definition**
**Location:** `packages/components/nodes/agentflow/Agent/Agent.ts`  
**Lines:** 235-264 (Currently **COMMENTED OUT**)

```typescript
{
    label: 'Knowledge (Document Stores)',
    name: 'agentKnowledgeDocumentStores',
    type: 'array',
    description: 'Give your agent context...',
    array: [
        {
            label: 'Document Store',        // Dropdown
            name: 'documentStore',
            type: 'asyncOptions',
            loadMethod: 'listStores'        // ← Data source!
        },
        {
            label: 'Describe Knowledge',    // Textarea
            name: 'docStoreDescription',
            type: 'string',
            rows: 4,
            placeholder: 'Describe what the knowledge base is about...'
        },
        {
            label: 'Return Source Documents', // Toggle
            name: 'returnSourceDocuments',
            type: 'boolean',
            optional: true
        }
    ]
}
```

---

## 🎨 **2. WHERE IS THE CSS?**

### **Main SCSS Files:**

#### **1. Style.scss** (Global styles)
**Location:** `packages/ui/src/assets/scss/style.scss`
- Generic animations
- Scrollbar styles
- Global utilities

#### **2. Agentic-AI-Theme.scss** (Custom theme)
**Location:** `packages/ui/src/assets/scss/agentic-ai-theme.scss`
- Your custom purple theme
- Dialog styling
- Button colors

#### **3. _themes-vars.module.scss** (Theme variables)
**Location:** `packages/ui/src/assets/scss/_themes-vars.module.scss`
- Color variables
- Theme constants

**Material-UI Inline Styles (Primary styling):**
The dialog's appearance comes from **Material-UI's `sx` prop** in the code itself:

```javascript
// Lines 189-198 in ArrayRenderer.jsx
<Box
    sx={{
        p: 2,                                          // Padding: 16px
        mt: 2,                                         // Margin top: 16px
        mb: 1,                                         // Margin bottom: 8px
        border: 1,                                     // Border width
        borderColor: theme.palette.grey[900] + 25,     // Border color (transparent gray)
        borderRadius: 2,                               // Border radius: 8px
        position: 'relative'                           // For delete button positioning
    }}
>
```

---

## 📊 **3. WHERE IS DATA COMING FROM?**

### **Flow Diagram:**

```
User clicks "Document Store" dropdown
           ↓
AsyncDropdown component
           ↓
Calls loadMethod: 'listStores'
           ↓
Backend method: Agent.listStores()
           ↓
Query database for document stores
           ↓
Returns [{name: 'store1', label: 'Store 1'}, ...]
           ↓
Displays in dropdown
```

---

### **Backend Method** (Commented out)
**Location:** `packages/components/nodes/agentflow/Agent/Agent.ts`  
**Lines:** 500-520 (Currently **COMMENTED OUT**)

```typescript
async listStores(_: INodeData, options: ICommonObject): Promise<INodeOptionsValue[]> {
    const returnData: INodeOptionsValue[] = []
    
    const appDataSource = options.appDataSource as DataSource
    const databaseEntities = options.databaseEntities as IDatabaseEntity
    
    // Get all document stores from database
    const stores = await appDataSource
        .getRepository(databaseEntities['DocumentStore'])
        .findBy(searchOptions)
    
    for (const store of stores) {
        if (store.status === 'UPSERTED') {
            returnData.push({
                name: `${store.id}:${store.name}`,
                label: store.name,
                description: store.description
            })
        }
    }
    
    return returnData
}
```

**What it does:**
1. Queries the **database** for document stores
2. Filters only **UPSERTED** stores (ready to use)
3. Returns store names with IDs
4. Dropdown displays these options

---

### **Data Storage:**

**When user saves:**
```javascript
// Stored in node data:
data.inputs = {
    agentKnowledgeDocumentStores: [
        {
            documentStore: '123:MyDocuments',  // ID:Name format
            docStoreDescription: 'Legal contracts and agreements',
            returnSourceDocuments: true
        },
        {
            documentStore: '456:CompanyWiki',
            docStoreDescription: 'Internal documentation',
            returnSourceDocuments: false
        }
    ]
}
```

---

## 📁 **COMPLETE FILE STRUCTURE**

```
Knowledge Dialog Code:
├── Frontend UI:
│   ├── ArrayRenderer.jsx          ← Renders the dialog
│   │   ├── Add/Delete buttons (Lines 132-173)
│   │   ├── Array item boxes (Lines 189-218)
│   │   └── Individual inputs (Lines 219-260)
│   │
│   ├── NodeInputHandler.jsx       ← Handles input fields
│   │   ├── Text fields (Lines ~1080)
│   │   ├── Dropdown (Lines 1149-1160)
│   │   └── AsyncDropdown (Lines 1172-1215)
│   │
│   └── EditNodeDialog.jsx         ← Dialog wrapper
│       └── Renders the edit dialog
│
├── Backend Definition:
│   ├── Agent.ts                    ← Schema definition
│   │   ├── Lines 235-264: Commented out!
│   │   ├── Line 245: loadMethod: 'listStores'
│   │   └── Lines 500-520: listStores() method
│   │
│   └── Database:
│       └── DocumentStore table     ← Stores uploaded docs
│
└── CSS/Styling:
    ├── agentic-ai-theme.scss       ← Custom purple theme
    ├── _themes-vars.module.scss    ← Theme variables
    └── style.scss                  ← Global styles
```

---

## 🔧 **HOW TO UNCOMMENT THIS FEATURE**

### **Step 1: Uncomment the Schema**
**File:** `packages/components/nodes/agentflow/Agent/Agent.ts`  
**Lines:** 235-264

```typescript
// Remove the comment markers /* */
{
    label: 'Knowledge (Document Stores)',
    name: 'agentKnowledgeDocumentStores',
    type: 'array',
    // ... rest of the definition
}
```

### **Step 2: Uncomment listStores()**
**File:** `packages/components/nodes/agentflow/Agent/Agent.ts`  
**Lines:** 500-520

```typescript
// Remove /* and */
async listStores(_: INodeData, options: ICommonObject) {
    // ... implementation
}
```

### **Step 3: Rebuild**
```bash
pnpm build
```

---

## 🎨 **KEY STYLING PROPERTIES**

### **Array Item Box (Each Knowledge Entry):**
```javascript
{
    padding: 16px,           // p: 2
    marginTop: 16px,         // mt: 2
    marginBottom: 8px,       // mb: 1
    border: '1px solid #00000025',  // Gray with transparency
    borderRadius: 8px,       // Rounded corners
    position: 'relative'     // For delete button
}
```

### **Button:**
```javascript
{
    variant: 'outlined',     // Border style
    startIcon: <IconPlus />  // Plus icon
}
```

### **Colors (from theme):**
- Primary: Purple
- Background: White (light mode) / Dark (dark mode)
- Border: Gray with 25% opacity
- Delete button: Red on hover

---

## 📝 **SUMMARY**

| **Aspect** | **Location** | **Description** |
|-----------|-------------|----------------|
| **Dialog Code** | `ArrayRenderer.jsx` | Renders array input dialog |
| **Input Fields** | `NodeInputHandler.jsx` | Handles individual inputs |
| **Schema Def** | `Agent.ts` Lines 235-264 | Currently COMMENTED OUT |
| **Data Source** | `Agent.ts` Lines 500-520 | `listStores()` - COMMENTED OUT |
| **CSS** | `agentic-ai-theme.scss` | Your custom theme |
| **Inline Styles** | Material-UI `sx` prop | In ArrayRenderer.jsx |

The dialog you see in the image is currently **NOT ACTIVE** because the code is commented out. That's why the "Knowledge" sections are hidden in your Agent node!






"""
Government Schemes Knowledge Base - used by FastAPI backend
Mirrors the mobile app's schemes.js data
"""

SCHEMES_DB = [
    {
        "id": "pmjdy",
        "name": "PM Jan Dhan Yojana",
        "fullName": "Pradhan Mantri Jan Dhan Yojana",
        "category": "finance",
        "ministry": "Ministry of Finance",
        "launched": "2014",
        "icon": "🏦",
        "color": "#F39C12",
        "summary": "Financial inclusion program to ensure access to banking, savings, credit, insurance, and pension services.",
        "description": "PM Jan Dhan Yojana is a National Mission For Financial Inclusion to ensure access to financial services, namely Banking/Savings & Deposit Accounts, Remittance, Credit, Insurance, Pension in an affordable manner.",
        "eligibility": ["Indian citizen above 10 years", "Those without a bank account", "Any person from rural or urban area"],
        "benefits": ["Zero balance savings account", "RuPay Debit Card", "Accidental insurance of ₹2 lakh", "Overdraft facility up to ₹10,000", "Life insurance cover of ₹30,000"],
        "howToApply": ["Visit nearest bank branch or BC point", "Fill account opening form", "Submit KYC documents", "Get RuPay card and account number"],
        "documents": ["Aadhar Card", "Voter ID or PAN Card", "Passport size photos"],
        "website": "https://pmjdy.gov.in",
        "helpline": "1800-11-0001",
        "keywords": ["jan dhan", "bank account", "zero balance", "rupay", "financial inclusion", "banking"],
        "translations": {
            "hi": {
                "name": "पीएम जन धन योजना",
                "summary": "बैंकिंग, बचत, क्रेडिट, बीमा और पेंशन जैसी वित्तीय सेवाओं तक पहुंच सुनिश्चित करने का कार्यक्रम।",
                "benefits": ["शून्य शेष बचत खाता", "रुपे डेबिट कार्ड", "₹2 लाख का दुर्घटना बीमा"],
            }
        }
    },
    {
        "id": "ayushman",
        "name": "Ayushman Bharat",
        "fullName": "Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana",
        "category": "health",
        "ministry": "Ministry of Health and Family Welfare",
        "launched": "2018",
        "icon": "🏥",
        "color": "#E74C3C",
        "summary": "World's largest government-funded health insurance scheme providing ₹5 lakh coverage per family per year.",
        "description": "Ayushman Bharat PM-JAY covers over 10 crore poor and vulnerable families for secondary and tertiary care hospitalization.",
        "eligibility": ["Poor and vulnerable families from SECC database", "Families from rural deprivation categories", "Workers in specific occupational categories"],
        "benefits": ["Health coverage of ₹5 lakh per family per year", "Cashless treatment at empanelled hospitals", "No restriction on family size or age"],
        "howToApply": ["Check eligibility on pmjay.gov.in", "Visit nearest Common Service Centre", "Register with Aadhar at hospital"],
        "documents": ["Aadhar Card", "Ration Card", "SECC database proof"],
        "website": "https://pmjay.gov.in",
        "helpline": "14555",
        "keywords": ["ayushman", "health insurance", "medical", "hospital", "pmjay", "health card"],
        "translations": {
            "hi": {
                "name": "आयुष्मान भारत",
                "summary": "प्रति परिवार ₹5 लाख का स्वास्थ्य बीमा।",
                "benefits": ["₹5 लाख कवरेज", "कैशलेस उपचार"],
            }
        }
    },
    {
        "id": "pmkisan",
        "name": "PM Kisan Samman Nidhi",
        "fullName": "Pradhan Mantri Kisan Samman Nidhi",
        "category": "agriculture",
        "ministry": "Ministry of Agriculture & Farmers Welfare",
        "launched": "2019",
        "icon": "🌾",
        "color": "#27AE60",
        "summary": "Direct income support of ₹6,000 per year to all land-holding farmer families.",
        "description": "Under PM KISAN, all land holding farmers' families shall be provided financial benefit of ₹6000 per year in three equal installments.",
        "eligibility": ["Small and marginal farmers", "Having cultivable land", "All land holding farmers"],
        "benefits": ["₹6,000 per year direct benefit transfer", "₹2,000 every 4 months", "Directly credited to bank account"],
        "howToApply": ["Register on pmkisan.gov.in", "Visit nearest CSC center", "Contact local Patwari"],
        "documents": ["Aadhar Card", "Bank Account details", "Land Records (Khasra/Khatauni)"],
        "website": "https://pmkisan.gov.in",
        "helpline": "155261",
        "keywords": ["pm kisan", "farmer", "agriculture", "kisan", "farming", "crop", "land", "6000"],
        "translations": {
            "hi": {
                "name": "पीएम किसान सम्मान निधि",
                "summary": "सभी किसान परिवारों को प्रति वर्ष ₹6,000 की सहायता।",
                "benefits": ["₹6,000 वार्षिक सहायता", "प्रत्यक्ष बैंक ट्रांसफर"],
            }
        }
    },
    {
        "id": "pmay",
        "name": "PM Awas Yojana",
        "fullName": "Pradhan Mantri Awas Yojana",
        "category": "housing",
        "ministry": "Ministry of Housing and Urban Affairs",
        "launched": "2015",
        "icon": "🏠",
        "color": "#9B59B6",
        "summary": "Housing for All mission to provide affordable housing to urban poor.",
        "description": "PMAY aims to provide affordable housing to the urban poor. 20 million houses to be built in urban areas.",
        "eligibility": ["Economically Weaker Section (EWS)", "Low Income Group (LIG)", "Middle Income Group (MIG)", "First-time home buyers only"],
        "benefits": ["Interest subsidy up to 6.5%", "Houses with basic amenities", "Women co-ownership preferred"],
        "howToApply": ["Apply online at pmaymis.gov.in", "Visit Urban Local Body office", "Apply through bank"],
        "documents": ["Aadhar Card", "Income Certificate", "Bank Account", "Property documents"],
        "website": "https://pmaymis.gov.in",
        "helpline": "1800-11-6446",
        "keywords": ["awas", "housing", "home", "PMAY", "affordable housing", "house", "flat"],
        "translations": {
            "hi": {
                "name": "पीएम आवास योजना",
                "summary": "शहरी गरीबों के लिए किफायती आवास।",
                "benefits": ["6.5% ब्याज सब्सिडी", "बुनियादी सुविधाओं के साथ घर"],
            }
        }
    },
    {
        "id": "mnrega",
        "name": "MGNREGA",
        "fullName": "Mahatma Gandhi National Rural Employment Guarantee Act",
        "category": "employment",
        "ministry": "Ministry of Rural Development",
        "launched": "2005",
        "icon": "⛏️",
        "color": "#1ABC9C",
        "summary": "Guarantees 100 days of wage employment in a financial year to rural households.",
        "description": "MGNREGA provides at least 100 days of guaranteed wage employment in a financial year to every rural household.",
        "eligibility": ["Adult members of rural household", "Willing to do unskilled manual work", "Registered in Job Card"],
        "benefits": ["100 days guaranteed employment", "Minimum wage as per state", "1/3rd reserved for women"],
        "howToApply": ["Register at Gram Panchayat", "Get Job Card issued", "Apply for work at GP office"],
        "documents": ["Aadhar Card", "Residence Proof", "Photo"],
        "website": "https://nrega.nic.in",
        "helpline": "1800-111-555",
        "keywords": ["mgnrega", "nrega", "employment", "rural", "job", "work", "100 days", "mahatma gandhi"],
        "translations": {
            "hi": {
                "name": "मनरेगा",
                "summary": "100 दिनों का गारंटीड रोजगार।",
                "benefits": ["100 दिन गारंटीड रोजगार", "न्यूनतम मजदूरी"],
            }
        }
    },
]

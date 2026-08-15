#!/usr/bin/env python3
"""
Backend API Testing for Apex Sports Arena
Tests all backend endpoints for functionality, error handling, and data validation
"""

import requests
import json
from datetime import datetime, timedelta

# Backend URL from environment
BASE_URL = "https://zen-antonelli-5.preview.emergentagent.com/api"

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    END = '\033[0m'

def print_test(test_name, status, message=""):
    """Print test result with color coding"""
    if status == "PASS":
        print(f"{Colors.GREEN}✓ PASS{Colors.END} - {test_name}")
        if message:
            print(f"  {message}")
    elif status == "FAIL":
        print(f"{Colors.RED}✗ FAIL{Colors.END} - {test_name}")
        if message:
            print(f"  {Colors.RED}{message}{Colors.END}")
    elif status == "INFO":
        print(f"{Colors.BLUE}ℹ INFO{Colors.END} - {test_name}")
        if message:
            print(f"  {message}")

def test_health_check():
    """Test GET /api/ - Health check endpoint"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: GET /api/ - Health Check{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    try:
        response = requests.get(f"{BASE_URL}/", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data:
                print_test("Health check endpoint", "PASS", f"Response: {data}")
                return True
            else:
                print_test("Health check endpoint", "FAIL", "Response missing 'message' field")
                return False
        else:
            print_test("Health check endpoint", "FAIL", f"Status code: {response.status_code}")
            return False
    except Exception as e:
        print_test("Health check endpoint", "FAIL", f"Exception: {str(e)}")
        return False

def test_create_booking():
    """Test POST /api/bookings - Create a new booking"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: POST /api/bookings - Create Booking{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    booking_data = {
        "customer_name": "Rajesh Kumar",
        "customer_phone": "+91 9876543210",
        "booking_date": "2026-06-25",
        "slots": [
            {
                "slot_id": 15,
                "time": "07:00 AM - 08:00 AM",
                "type": "morning",
                "price": 700
            }
        ],
        "total_amount": 700,
        "advance_paid": 210,
        "special_notes": "Please ensure the court is well-lit"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/bookings",
            json=booking_data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            
            # Validate response structure
            required_fields = ["id", "booking_id", "customer_name", "customer_phone", 
                             "booking_date", "slots", "total_amount", "advance_paid", 
                             "remaining_amount", "status", "is_weekend"]
            
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print_test("Create booking", "FAIL", f"Missing fields: {missing_fields}")
                return False, None
            
            # Validate calculations
            if data["remaining_amount"] != (data["total_amount"] - data["advance_paid"]):
                print_test("Create booking", "FAIL", "Incorrect remaining_amount calculation")
                return False, None
            
            # Validate weekend detection (June 25, 2026 is Thursday)
            if data["is_weekend"] != False:
                print_test("Create booking", "FAIL", f"Incorrect is_weekend value: {data['is_weekend']} (should be False for Thursday)")
                return False, None
            
            print_test("Create booking", "PASS", f"Booking created with ID: {data['booking_id']}")
            print_test("Data validation", "PASS", "All fields present and calculations correct")
            return True, data["booking_id"]
        else:
            print_test("Create booking", "FAIL", f"Status code: {response.status_code}, Response: {response.text}")
            return False, None
    except Exception as e:
        print_test("Create booking", "FAIL", f"Exception: {str(e)}")
        return False, None

def test_get_bookings():
    """Test GET /api/bookings - Get all bookings"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: GET /api/bookings - Get All Bookings{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    try:
        response = requests.get(f"{BASE_URL}/bookings", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            if isinstance(data, list):
                print_test("Get all bookings", "PASS", f"Retrieved {len(data)} booking(s)")
                
                # If there are bookings, validate structure
                if len(data) > 0:
                    first_booking = data[0]
                    required_fields = ["id", "booking_id", "customer_name", "booking_date"]
                    missing_fields = [field for field in required_fields if field not in first_booking]
                    
                    if missing_fields:
                        print_test("Booking structure validation", "FAIL", f"Missing fields: {missing_fields}")
                        return False
                    else:
                        print_test("Booking structure validation", "PASS", "All required fields present")
                
                return True
            else:
                print_test("Get all bookings", "FAIL", "Response is not a list")
                return False
        else:
            print_test("Get all bookings", "FAIL", f"Status code: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        print_test("Get all bookings", "FAIL", f"Exception: {str(e)}")
        return False

def test_get_availability():
    """Test GET /api/bookings/availability/{date} - Check availability"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: GET /api/bookings/availability/2026-06-25{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    test_date = "2026-06-25"
    
    try:
        response = requests.get(f"{BASE_URL}/bookings/availability/{test_date}", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            # Validate response structure
            required_fields = ["date", "unavailable_slots", "total_bookings"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print_test("Get availability", "FAIL", f"Missing fields: {missing_fields}")
                return False
            
            # Validate data types
            if not isinstance(data["unavailable_slots"], list):
                print_test("Get availability", "FAIL", "unavailable_slots is not a list")
                return False
            
            if not isinstance(data["total_bookings"], int):
                print_test("Get availability", "FAIL", "total_bookings is not an integer")
                return False
            
            print_test("Get availability", "PASS", 
                      f"Date: {data['date']}, Unavailable slots: {len(data['unavailable_slots'])}, Total bookings: {data['total_bookings']}")
            return True
        else:
            print_test("Get availability", "FAIL", f"Status code: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        print_test("Get availability", "FAIL", f"Exception: {str(e)}")
        return False

def test_create_contact():
    """Test POST /api/contact - Submit contact form"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: POST /api/contact - Submit Contact Form{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    contact_data = {
        "name": "Priya Sharma",
        "phone": "+91 9876543210",
        "subject": "Inquiry about weekend rates",
        "message": "I would like to know more about your weekend pricing and availability for group bookings."
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/contact",
            json=contact_data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            
            # Validate response structure
            required_fields = ["id", "name", "phone", "message", "status", "created_at"]
            missing_fields = [field for field in required_fields if field not in data]
            
            if missing_fields:
                print_test("Create contact", "FAIL", f"Missing fields: {missing_fields}")
                return False, None
            
            # Validate status is set to "new"
            if data["status"] != "new":
                print_test("Create contact", "FAIL", f"Status should be 'new', got: {data['status']}")
                return False, None
            
            print_test("Create contact", "PASS", f"Contact created with ID: {data['id']}")
            return True, data["id"]
        else:
            print_test("Create contact", "FAIL", f"Status code: {response.status_code}, Response: {response.text}")
            return False, None
    except Exception as e:
        print_test("Create contact", "FAIL", f"Exception: {str(e)}")
        return False, None

def test_get_contacts():
    """Test GET /api/contact - Get all contact messages"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: GET /api/contact - Get All Contacts{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    try:
        response = requests.get(f"{BASE_URL}/contact", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            if isinstance(data, list):
                print_test("Get all contacts", "PASS", f"Retrieved {len(data)} contact message(s)")
                
                # If there are contacts, validate structure
                if len(data) > 0:
                    first_contact = data[0]
                    required_fields = ["id", "name", "phone", "message", "status"]
                    missing_fields = [field for field in required_fields if field not in first_contact]
                    
                    if missing_fields:
                        print_test("Contact structure validation", "FAIL", f"Missing fields: {missing_fields}")
                        return False
                    else:
                        print_test("Contact structure validation", "PASS", "All required fields present")
                
                return True
            else:
                print_test("Get all contacts", "FAIL", "Response is not a list")
                return False
        else:
            print_test("Get all contacts", "FAIL", f"Status code: {response.status_code}, Response: {response.text}")
            return False
    except Exception as e:
        print_test("Get all contacts", "FAIL", f"Exception: {str(e)}")
        return False

def test_error_handling():
    """Test error handling for invalid requests"""
    print(f"\n{Colors.BLUE}{'='*60}{Colors.END}")
    print(f"{Colors.BLUE}Testing: Error Handling{Colors.END}")
    print(f"{Colors.BLUE}{'='*60}{Colors.END}")
    
    all_passed = True
    
    # Test 1: Create booking with missing required fields
    try:
        invalid_booking = {
            "customer_name": "Test User"
            # Missing other required fields
        }
        response = requests.post(
            f"{BASE_URL}/bookings",
            json=invalid_booking,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 422:  # Validation error
            print_test("Invalid booking data handling", "PASS", "Correctly rejected with 422")
        else:
            print_test("Invalid booking data handling", "FAIL", f"Expected 422, got {response.status_code}")
            all_passed = False
    except Exception as e:
        print_test("Invalid booking data handling", "FAIL", f"Exception: {str(e)}")
        all_passed = False
    
    # Test 2: Create contact with missing required fields
    try:
        invalid_contact = {
            "name": "Test User"
            # Missing phone and message
        }
        response = requests.post(
            f"{BASE_URL}/contact",
            json=invalid_contact,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 422:  # Validation error
            print_test("Invalid contact data handling", "PASS", "Correctly rejected with 422")
        else:
            print_test("Invalid contact data handling", "FAIL", f"Expected 422, got {response.status_code}")
            all_passed = False
    except Exception as e:
        print_test("Invalid contact data handling", "FAIL", f"Exception: {str(e)}")
        all_passed = False
    
    return all_passed

def main():
    """Run all backend tests"""
    print(f"\n{Colors.YELLOW}{'='*60}{Colors.END}")
    print(f"{Colors.YELLOW}APEX SPORTS ARENA - BACKEND API TESTING{Colors.END}")
    print(f"{Colors.YELLOW}Backend URL: {BASE_URL}{Colors.END}")
    print(f"{Colors.YELLOW}{'='*60}{Colors.END}")
    
    results = {
        "passed": 0,
        "failed": 0,
        "total": 0
    }
    
    # Test 1: Health Check
    if test_health_check():
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Test 2: Create Booking
    booking_success, booking_id = test_create_booking()
    if booking_success:
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Test 3: Get All Bookings
    if test_get_bookings():
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Test 4: Get Availability
    if test_get_availability():
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Test 5: Create Contact
    contact_success, contact_id = test_create_contact()
    if contact_success:
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Test 6: Get All Contacts
    if test_get_contacts():
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Test 7: Error Handling
    if test_error_handling():
        results["passed"] += 1
    else:
        results["failed"] += 1
    results["total"] += 1
    
    # Print summary
    print(f"\n{Colors.YELLOW}{'='*60}{Colors.END}")
    print(f"{Colors.YELLOW}TEST SUMMARY{Colors.END}")
    print(f"{Colors.YELLOW}{'='*60}{Colors.END}")
    print(f"Total Tests: {results['total']}")
    print(f"{Colors.GREEN}Passed: {results['passed']}{Colors.END}")
    print(f"{Colors.RED}Failed: {results['failed']}{Colors.END}")
    
    if results['failed'] == 0:
        print(f"\n{Colors.GREEN}{'='*60}{Colors.END}")
        print(f"{Colors.GREEN}ALL TESTS PASSED! ✓{Colors.END}")
        print(f"{Colors.GREEN}{'='*60}{Colors.END}")
        return 0
    else:
        print(f"\n{Colors.RED}{'='*60}{Colors.END}")
        print(f"{Colors.RED}SOME TESTS FAILED! ✗{Colors.END}")
        print(f"{Colors.RED}{'='*60}{Colors.END}")
        return 1

if __name__ == "__main__":
    exit(main())

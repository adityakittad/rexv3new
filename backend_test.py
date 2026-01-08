import requests
import sys
import json
from datetime import datetime

class RexoraAPITester:
    def __init__(self, base_url="https://stable-rexora-dev.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_project_id = None
        self.created_review_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_admin_login_success(self):
        """Test admin login with correct credentials"""
        success, response = self.run_test(
            "Admin Login (Success)",
            "POST",
            "admin/login",
            200,
            data={"email": "adityakittad23@gmail.com", "password": "Sneha@1054"}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_admin_login_failure(self):
        """Test admin login with wrong credentials"""
        return self.run_test(
            "Admin Login (Wrong Credentials)",
            "POST",
            "admin/login",
            401,
            data={"email": "wrong@email.com", "password": "wrongpass"}
        )

    def test_admin_verify_with_token(self):
        """Test admin verify with valid token"""
        if not self.token:
            print("❌ No token available for verification test")
            return False
        
        return self.run_test(
            "Admin Verify (With Token)",
            "GET",
            "admin/verify",
            200,
            headers={'Authorization': f'Bearer {self.token}'}
        )

    def test_admin_verify_without_token(self):
        """Test admin verify without token"""
        return self.run_test(
            "Admin Verify (No Token)",
            "GET",
            "admin/verify",
            401,
            headers={}
        )

    def test_get_projects(self):
        """Test get projects (public endpoint)"""
        return self.run_test("Get Projects", "GET", "projects", 200)

    def test_create_project(self):
        """Test create project (requires auth)"""
        project_data = {
            "title": "Test Project",
            "description": "A test project for API testing",
            "media_type": "image",
            "media_url": "https://example.com/test-image.jpg",
            "thumbnail_url": "https://example.com/test-thumb.jpg"
        }
        
        success, response = self.run_test(
            "Create Project",
            "POST",
            "projects",
            200,
            data=project_data
        )
        
        if success and 'id' in response:
            self.created_project_id = response['id']
            print(f"   Created project ID: {self.created_project_id}")
            return True
        return False

    def test_update_project(self):
        """Test update project (requires auth)"""
        if not self.created_project_id:
            print("❌ No project ID available for update test")
            return False
        
        update_data = {
            "title": "Updated Test Project",
            "description": "Updated description"
        }
        
        return self.run_test(
            "Update Project",
            "PUT",
            f"projects/{self.created_project_id}",
            200,
            data=update_data
        )

    def test_delete_project(self):
        """Test delete project (requires auth)"""
        if not self.created_project_id:
            print("❌ No project ID available for delete test")
            return False
        
        return self.run_test(
            "Delete Project",
            "DELETE",
            f"projects/{self.created_project_id}",
            200
        )

    def test_get_reviews(self):
        """Test get reviews (public endpoint)"""
        return self.run_test("Get Reviews", "GET", "reviews", 200)

    def test_create_review(self):
        """Test create review (requires auth)"""
        review_data = {
            "client_name": "Test Client",
            "review_text": "This is a test review for API testing",
            "rating": 5
        }
        
        success, response = self.run_test(
            "Create Review",
            "POST",
            "reviews",
            200,
            data=review_data
        )
        
        if success and 'id' in response:
            self.created_review_id = response['id']
            print(f"   Created review ID: {self.created_review_id}")
            return True
        return False

    def test_update_review(self):
        """Test update review (requires auth)"""
        if not self.created_review_id:
            print("❌ No review ID available for update test")
            return False
        
        update_data = {
            "client_name": "Updated Test Client",
            "rating": 4
        }
        
        return self.run_test(
            "Update Review",
            "PUT",
            f"reviews/{self.created_review_id}",
            200,
            data=update_data
        )

    def test_delete_review(self):
        """Test delete review (requires auth)"""
        if not self.created_review_id:
            print("❌ No review ID available for delete test")
            return False
        
        return self.run_test(
            "Delete Review",
            "DELETE",
            f"reviews/{self.created_review_id}",
            200
        )

    def test_get_site_content(self):
        """Test get site content (public endpoint)"""
        return self.run_test("Get Site Content", "GET", "site-content", 200)

    def test_update_site_content(self):
        """Test update site content (requires auth)"""
        content_data = {
            "hero_title": "Updated Rexora Media",
            "hero_subtitle": "Updated subtitle for testing",
            "about_text": "Updated about text for API testing"
        }
        
        return self.run_test(
            "Update Site Content",
            "PUT",
            "site-content",
            200,
            data=content_data
        )

    def test_submit_contact(self):
        """Test submit contact form (public endpoint)"""
        contact_data = {
            "name": "Test User",
            "email": "test@example.com",
            "message": "This is a test contact submission"
        }
        
        return self.run_test(
            "Submit Contact Form",
            "POST",
            "contact",
            200,
            data=contact_data
        )

    def test_get_contact_submissions(self):
        """Test get contact submissions (requires auth)"""
        return self.run_test(
            "Get Contact Submissions",
            "GET",
            "contact",
            200
        )

def main():
    print("🚀 Starting Rexora Media API Tests")
    print("=" * 50)
    
    tester = RexoraAPITester()
    
    # Test sequence
    tests = [
        # Basic health check
        tester.test_health_check,
        
        # Authentication tests
        tester.test_admin_login_failure,  # Test wrong credentials first
        tester.test_admin_verify_without_token,  # Test without token
        tester.test_admin_login_success,  # Get valid token
        tester.test_admin_verify_with_token,  # Test with valid token
        
        # Projects CRUD
        tester.test_get_projects,
        tester.test_create_project,
        tester.test_update_project,
        tester.test_delete_project,
        
        # Reviews CRUD
        tester.test_get_reviews,
        tester.test_create_review,
        tester.test_update_review,
        tester.test_delete_review,
        
        # Site content
        tester.test_get_site_content,
        tester.test_update_site_content,
        
        # Contact
        tester.test_submit_contact,
        tester.test_get_contact_submissions,
    ]
    
    # Run all tests
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())
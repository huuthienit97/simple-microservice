#!/bin/bash

# Integration Tests Runner for Three Services
# This script runs integration tests for User, Auth, and Email services

echo "🚀 Starting Three Services Integration Tests"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if services are running
check_service() {
    local service_name=$1
    local service_url=$2
    
    print_status "Checking $service_name at $service_url..."
    
    if curl -s "$service_url/health" > /dev/null 2>&1; then
        print_success "$service_name is running"
        return 0
    else
        print_error "$service_name is not running at $service_url"
        return 1
    fi
}

# Start services if not running
start_services() {
    print_status "Starting services..."
    
    # Start User Service
    if ! check_service "User Service" "http://localhost:6001"; then
        print_status "Starting User Service..."
        cd ../../user-service
        npm run dev &
        USER_PID=$!
        cd ../email-service
        sleep 5
    fi
    
    # Start Auth Service
    if ! check_service "Auth Service" "http://localhost:6002"; then
        print_status "Starting Auth Service..."
        cd ../../auth-service
        npm run dev &
        AUTH_PID=$!
        cd ../email-service
        sleep 5
    fi
    
    # Start Email Service
    if ! check_service "Email Service" "http://localhost:6003"; then
        print_status "Starting Email Service..."
        npm run dev &
        EMAIL_PID=$!
        sleep 5
    fi
}

# Run specific test suite
run_test_suite() {
    local test_file=$1
    local test_name=$2
    
    print_status "Running $test_name..."
    echo "----------------------------------------"
    
    if npm test -- "$test_file" --verbose; then
        print_success "$test_name completed successfully"
        return 0
    else
        print_error "$test_name failed"
        return 1
    fi
}

# Cleanup function
cleanup() {
    print_status "Cleaning up..."
    
    if [ ! -z "$USER_PID" ]; then
        kill $USER_PID 2>/dev/null
    fi
    
    if [ ! -z "$AUTH_PID" ]; then
        kill $AUTH_PID 2>/dev/null
    fi
    
    if [ ! -z "$EMAIL_PID" ]; then
        kill $EMAIL_PID 2>/dev/null
    fi
}

# Set up trap for cleanup
trap cleanup EXIT

# Main execution
main() {
    print_status "Three Services Integration Test Suite"
    echo "=============================================="
    
    # Check if we're in the right directory
    if [ ! -f "package.json" ]; then
        print_error "Please run this script from the email-service directory"
        exit 1
    fi
    
    # Start services
    start_services
    
    # Wait for services to be ready
    print_status "Waiting for services to be ready..."
    sleep 10
    
    # Final service check
    print_status "Final service health check..."
    
    local all_services_ready=true
    
    if ! check_service "User Service" "http://localhost:6001"; then
        all_services_ready=false
    fi
    
    if ! check_service "Auth Service" "http://localhost:6002"; then
        all_services_ready=false
    fi
    
    if ! check_service "Email Service" "http://localhost:6003"; then
        all_services_ready=false
    fi
    
    if [ "$all_services_ready" = false ]; then
        print_error "Not all services are ready. Please check service logs."
        exit 1
    fi
    
    print_success "All services are ready!"
    echo ""
    
    # Run test suites
    local test_results=()
    
    # 1. Three Services Workflow Test
    if run_test_suite "tests/integration/three-services-workflow.test.ts" "Three Services Workflow"; then
        test_results+=("✅ Three Services Workflow")
    else
        test_results+=("❌ Three Services Workflow")
    fi
    
    echo ""
    
    # 2. User Service Test
    if run_test_suite "tests/integration/user-service.test.ts" "User Service Integration"; then
        test_results+=("✅ User Service Integration")
    else
        test_results+=("❌ User Service Integration")
    fi
    
    echo ""
    
    # 3. Auth Service Test
    if run_test_suite "tests/integration/auth-service.test.ts" "Auth Service Integration"; then
        test_results+=("✅ Auth Service Integration")
    else
        test_results+=("❌ Auth Service Integration")
    fi
    
    echo ""
    
    # 4. Email Service Test
    if run_test_suite "tests/integration/email-service.test.ts" "Email Service Integration"; then
        test_results+=("✅ Email Service Integration")
    else
        test_results+=("❌ Email Service Integration")
    fi
    
    echo ""
    echo "=============================================="
    print_status "Test Results Summary:"
    echo "=============================================="
    
    for result in "${test_results[@]}"; do
        echo "$result"
    done
    
    echo ""
    
    # Count results
    local passed=$(printf '%s\n' "${test_results[@]}" | grep -c "✅")
    local failed=$(printf '%s\n' "${test_results[@]}" | grep -c "❌")
    
    if [ "$failed" -eq 0 ]; then
        print_success "All integration tests passed! ($passed/$((passed + failed)))"
        exit 0
    else
        print_error "Some integration tests failed! ($passed passed, $failed failed)"
        exit 1
    fi
}

# Run main function
main "$@"

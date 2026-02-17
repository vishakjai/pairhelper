
import sys
import os
import asyncio

# Add backend directory to path so we can import services
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from services.llm_parser_service import LLMParserService

def test_rate_formatting():
    service = LLMParserService()
    
    # Mock LLM result
    mock_result = {
        "skills": [],
        "education": "BS",
        "questions": ["Q1"],
        "filters": ["F1"],
        "domainExperience": [],
        "recentJobExperience": []
    }
    
    # Test Case 1: With Pay Rate
    max_rate = 85.0
    transformed = service._validate_and_transform(mock_result, pay_rate_max=max_rate)
    
    filters = transformed["filters"]
    budget_filter = next((f for f in filters if "Rate must be within budget" in f), None)
    
    print(f"Test 1 (Rate {max_rate}): Found filter: '{budget_filter}'")
    
    expected = f"Rate must be within budget (Max: ${max_rate}/hr)"
    if budget_filter == expected:
        print("PASS: Rate formatted correctly")
    else:
        print(f"FAIL: Expected '{expected}', got '{budget_filter}'")

    # Test Case 2: Without Pay Rate
    transformed_no_rate = service._validate_and_transform(mock_result, pay_rate_max=None)
    filters_no_rate = transformed_no_rate["filters"]
    budget_filter_no_rate = next((f for f in filters_no_rate if "Rate must be within budget" in f), None)
    
    print(f"Test 2 (No Rate): Found filter: '{budget_filter_no_rate}'")
    
    expected_no_rate = "Rate must be within budget"
    if budget_filter_no_rate == expected_no_rate:
        print("PASS: Default filter used correctly")
    else:
        print(f"FAIL: Expected '{expected_no_rate}', got '{budget_filter_no_rate}'")

if __name__ == "__main__":
    test_rate_formatting()

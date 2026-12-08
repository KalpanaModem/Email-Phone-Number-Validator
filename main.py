def validate_email():
    print("Email validation selected")

def validate_phone():
    print("Phone number validation selected")

def add_contact():
    print("Add contact selected")

def search_contact():
    print("Search contact selected")

def delete_contact():
    print("Delete contact selected")

def display_contacts():
    print("Display contacts selected")


while True:
    print("\n===== EMAIL & PHONE VALIDATOR =====")
    print("1. Validate Email")
    print("2. Validate Phone Number")
    print("3. Add Contact")
    print("4. Search Contact")
    print("5. Delete Contact")
    print("6. Display Contacts")
    print("7. Exit")

    choice = input("Enter your choice: ")

    if choice == "1":
        validate_email()
    elif choice == "2":
        validate_phone()
    elif choice == "3":
        add_contact()
    elif choice == "4":
        search_contact()
    elif choice == "5":
        delete_contact()
    elif choice == "6":
        display_contacts()
    elif choice == "7":
        print("Thank you! Exiting...")
        break
    else:
        print("Invalid choice. Try again.")

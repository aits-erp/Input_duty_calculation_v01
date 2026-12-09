app_name = "input_duty_calculation"
app_title = "Input Duty Calculation"
app_publisher = "sukku"
app_description = "Input Duty Calculation for ERPNext"
app_email = "sukeshanee@gmail.com"
app_license = "mit"

# Apps
# ------------------

# fixtures = [
#     {
#         "dt": "Custom Field",
#         "filters": [
#             ["name", "=", "Purchase Order Item-custom_input_duty_calculation"]
#         ]
#     }
# ]


# fixtures = [
#     {
#         "dt": "Custom Field",
#         "filters": [
#             [
#                 "name",
#                 "in",
#                 [
#                     "Purchase Order Item-custom_input_duty_calculation",
#                     "Purchase Receipt Item-custom_input_duty_calculation",
#                     "Purchase Invoice Item-custom_input_duty_calculation",
#                     "Sales Order Item-custom_input_duty_calculation",
#                     "Sales Invoice Item-custom_input_duty_calculation",
#                     "Delivery Note Item-custom_input_duty_calculation"
#                 ]
#             ]
#         ]
#     }
# ]

# # doctype_js = {
# #     "Purchase Order": "public/js/purchase_order.js"
# # }

# doctype_js = {
#     "Purchase Order": "public/js/purchase_order.js",
#     "Purchase Receipt": "public/js/purchase_receipt.js",
#     "Purchase Invoice": "public/js/purchase_invoice.js",
#     "Sales Order": "public/js/sales_order.js",
#     "Sales Invoice": "public/js/sales_invoice.js",
#     "Delivery Note": "public/js/delivery_note.js",
# }




fixtures = [
    {
        "dt": "Custom Field",
        "filters": [
            [
                "name",
                "in",
                [
                    "Purchase Order Item-custom_input_duty_calculation",
                    "Purchase Receipt Item-custom_input_duty_calculation",
                    "Purchase Invoice Item-custom_input_duty_calculation"
                ]
            ]
        ]
    }
]

doctype_js = {
    "Purchase Order": "public/js/purchase_order.js",
    "Purchase Receipt": "public/js/purchase_receipt.js",
    "Purchase Invoice": "public/js/purchase_invoice.js",
}

# required_apps = []

# Each item in the list will be shown as an app in the apps page
# add_to_apps_screen = [
# 	{
# 		"name": "input_duty_calculation",
# 		"logo": "/assets/input_duty_calculation/logo.png",
# 		"title": "Input Duty Calculation",
# 		"route": "/input_duty_calculation",
# 		"has_permission": "input_duty_calculation.api.permission.has_app_permission"
# 	}
# ]

# Includes in <head>
# ------------------

# include js, css files in header of desk.html
# app_include_css = "/assets/input_duty_calculation/css/input_duty_calculation.css"
# app_include_js = "/assets/input_duty_calculation/js/input_duty_calculation.js"

# include js, css files in header of web template
# web_include_css = "/assets/input_duty_calculation/css/input_duty_calculation.css"
# web_include_js = "/assets/input_duty_calculation/js/input_duty_calculation.js"

# include custom scss in every website theme (without file extension ".scss")
# website_theme_scss = "input_duty_calculation/public/scss/website"

# include js, css files in header of web form
# webform_include_js = {"doctype": "public/js/doctype.js"}
# webform_include_css = {"doctype": "public/css/doctype.css"}

# include js in page
# page_js = {"page" : "public/js/file.js"}

# include js in doctype views
# doctype_js = {"doctype" : "public/js/doctype.js"}
# doctype_list_js = {"doctype" : "public/js/doctype_list.js"}
# doctype_tree_js = {"doctype" : "public/js/doctype_tree.js"}
# doctype_calendar_js = {"doctype" : "public/js/doctype_calendar.js"}

# Svg Icons
# ------------------
# include app icons in desk
# app_include_icons = "input_duty_calculation/public/icons.svg"

# Home Pages
# ----------

# application home page (will override Website Settings)
# home_page = "login"

# website user home page (by Role)
# role_home_page = {
# 	"Role": "home_page"
# }

# Generators
# ----------

# automatically create page for each record of this doctype
# website_generators = ["Web Page"]

# Jinja
# ----------

# add methods and filters to jinja environment
# jinja = {
# 	"methods": "input_duty_calculation.utils.jinja_methods",
# 	"filters": "input_duty_calculation.utils.jinja_filters"
# }

# Installation
# ------------

# before_install = "input_duty_calculation.install.before_install"
# after_install = "input_duty_calculation.install.after_install"

# Uninstallation
# ------------

# before_uninstall = "input_duty_calculation.uninstall.before_uninstall"
# after_uninstall = "input_duty_calculation.uninstall.after_uninstall"

# Integration Setup
# ------------------
# To set up dependencies/integrations with other apps
# Name of the app being installed is passed as an argument

# before_app_install = "input_duty_calculation.utils.before_app_install"
# after_app_install = "input_duty_calculation.utils.after_app_install"

# Integration Cleanup
# -------------------
# To clean up dependencies/integrations with other apps
# Name of the app being uninstalled is passed as an argument

# before_app_uninstall = "input_duty_calculation.utils.before_app_uninstall"
# after_app_uninstall = "input_duty_calculation.utils.after_app_uninstall"

# Desk Notifications
# ------------------
# See frappe.core.notifications.get_notification_config

# notification_config = "input_duty_calculation.notifications.get_notification_config"

# Permissions
# -----------
# Permissions evaluated in scripted ways

# permission_query_conditions = {
# 	"Event": "frappe.desk.doctype.event.event.get_permission_query_conditions",
# }
#
# has_permission = {
# 	"Event": "frappe.desk.doctype.event.event.has_permission",
# }

# DocType Class
# ---------------
# Override standard doctype classes

# override_doctype_class = {
# 	"ToDo": "custom_app.overrides.CustomToDo"
# }

# Document Events
# ---------------
# Hook on document methods and events

# doc_events = {
# 	"*": {
# 		"on_update": "method",
# 		"on_cancel": "method",
# 		"on_trash": "method"
# 	}
# }

# Scheduled Tasks
# ---------------

# scheduler_events = {
# 	"all": [
# 		"input_duty_calculation.tasks.all"
# 	],
# 	"daily": [
# 		"input_duty_calculation.tasks.daily"
# 	],
# 	"hourly": [
# 		"input_duty_calculation.tasks.hourly"
# 	],
# 	"weekly": [
# 		"input_duty_calculation.tasks.weekly"
# 	],
# 	"monthly": [
# 		"input_duty_calculation.tasks.monthly"
# 	],
# }

# Testing
# -------

# before_tests = "input_duty_calculation.install.before_tests"

# Overriding Methods
# ------------------------------
#
# override_whitelisted_methods = {
# 	"frappe.desk.doctype.event.event.get_events": "input_duty_calculation.event.get_events"
# }
#
# each overriding function accepts a `data` argument;
# generated from the base implementation of the doctype dashboard,
# along with any modifications made in other Frappe apps
# override_doctype_dashboards = {
# 	"Task": "input_duty_calculation.task.get_dashboard_data"
# }

# exempt linked doctypes from being automatically cancelled
#
# auto_cancel_exempted_doctypes = ["Auto Repeat"]

# Ignore links to specified DocTypes when deleting documents
# -----------------------------------------------------------

# ignore_links_on_delete = ["Communication", "ToDo"]

# Request Events
# ----------------
# before_request = ["input_duty_calculation.utils.before_request"]
# after_request = ["input_duty_calculation.utils.after_request"]

# Job Events
# ----------
# before_job = ["input_duty_calculation.utils.before_job"]
# after_job = ["input_duty_calculation.utils.after_job"]

# User Data Protection
# --------------------

# user_data_fields = [
# 	{
# 		"doctype": "{doctype_1}",
# 		"filter_by": "{filter_by}",
# 		"redact_fields": ["{field_1}", "{field_2}"],
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_2}",
# 		"filter_by": "{filter_by}",
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_3}",
# 		"strict": False,
# 	},
# 	{
# 		"doctype": "{doctype_4}"
# 	}
# ]

# Authentication and authorization
# --------------------------------

# auth_hooks = [
# 	"input_duty_calculation.auth.validate"
# ]

# Automatically update python controller files with type annotations for this app.
# export_python_type_annotations = True

# default_log_clearing_doctypes = {
# 	"Logging DocType Name": 30  # days to retain logs
# }

# Translation
# ------------
# List of apps whose translatable strings should be excluded from this app's translations.
# ignore_translatable_strings_from = []


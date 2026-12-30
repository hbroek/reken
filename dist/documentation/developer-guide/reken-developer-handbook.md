![Reken Developer Handbook](img/rdh-cover.jpg)



# Chapter 1: Introduction to Reken

## 1.1 What is Reken?

Reken is a powerful and lightweight JavaScript library designed to simplify the process of creating dynamic web pages using just HTML, CSS, and a dash of JavaScript. It empowers HTML developers, UX designers, and web app builders to add interactivity and dynamic behavior to their web pages without the need to delve into complex JavaScript frameworks or libraries.

At its core, Reken operates by enhancing standard HTML elements with a set of `data` attributes that allow you to:

- Render dynamic content, attributes, and styles.
- Conditionally render elements or toggle classes.
- Create repeating HTML elements, such as lists or tables.
- Efficiently handle user input through event listeners.
- Fetch and process data from RESTful web services.

Reken's primary goal is to maintain simplicity while achieving efficient dynamic updates in the Document Object Model (DOM) without relying on a virtual DOM tree. This approach not only makes it lightweight but also ensures performance.

## 1.2 Key Features

### 1.2.1 Minimal Learning Curve

Reken is designed to minimize the learning curve for developers who are already comfortable with HTML, CSS, and basic JavaScript. You can start creating dynamic web pages with Reken using the same skills and tools you're already familiar with.

### 1.2.2 Single DOM Tree

Unlike some other JavaScript frameworks that maintain a virtual DOM tree, Reken operates on the live DOM. This simplicity streamlines the development process and reduces the complexity of managing virtual DOMs.

### 1.2.3 Efficient DOM Updates

Reken updates only the parts of the DOM that need to change, minimizing the performance impact of dynamic updates and providing a responsive user experience.

### 1.2.4 No Tooling Required

Reken doesn't rely on complex build tools or transpilers. You can add Reken to your project with a simple script tag, making it accessible to a broad range of developers without additional tooling.

### 1.2.5 HTML Compliant

Reken-generated HTML remains fully compliant with standard HTML specifications, ensuring that your web pages are both standards-compliant and accessible.

## 1.3 Who Should Use Reken?

Reken is an excellent choice for a variety of web developers.

### 1.3.1 HTML Page Developers

If you primarily work with HTML and want to add dynamic behavior to your web pages without learning complex JavaScript frameworks, Reken is a perfect fit.

### 1.3.2 UX Designers

UX designers who want to bring their UI mockups to life and create interactive prototypes can leverage Reken's simplicity and efficiency.

### 1.3.3 Developers Building Prototypes

For quick prototyping and minimal viable product (MVP) development, Reken provides a straightforward solution to add interactivity without the need for extensive coding.

### 1.3.4 Web App Builders

Developers building lightweight web applications can benefit from Reken's performance and ease of use, especially when simplicity and efficiency are paramount.

## 1.4 Getting Started

The best way to start using Reken is by adding it to your web project and exploring the various Reken attributes that enable dynamic web page development. In Chapter 2, we'll cover the installation process in detail, allowing you to start using Reken in your projects quickly.

Before you dive into installation, it's essential to understand the core concepts of Reken and the attributes that power dynamic content and behavior. These will be discussed in Chapter 3.

In the next chapters, we will explore each Reken attribute in detail and learn how to leverage them for dynamic web development. You'll also gain insights into advanced features, such as creating reusable components and routing with Reken.

All the **source code for the examples** used in this handbook are available as [live demos](https://reken.dev/dist/documentation/developer-guide/code-samples/index.html).

```text
https://reken.dev/dist/documentation/developer-guide/code-samples/index.html
```

You can also [download](https://reken.dev/dist/documentation/developer-guide/reken-developer-handbook-code-samples.zip) the demos as a zip file to your computer.

```text
https://reken.dev/dist/documentation/developer-guide/reken-developer-handbook-code-samples.zip
```



The samples are organized by chapter and are named after the sections they are presented in.

Let's get started with installing Reken and exploring its attributes in the following chapters.



# Chapter 2: Installing Reken

Before you can harness the power of Reken to create dynamic web pages, you need to add Reken to your web project. In this chapter, we'll walk through the process of installing Reken and adding it to your HTML documents. 

## 2.1 Obtaining Reken

Reken is distributed as a JavaScript library that you can include in your project. You can obtain the Reken library from various sources, such as:

* **Official Website**: The Reken library can typically be downloaded from the official Reken website (https://www.reken.dev). Look for the latest version available for download.

* **CDN**: You can link to the Reken library directly from a content delivery network (CDN), such as jsDelivr (https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js). This method doesn't require you to download or host the library yourself.

* **GitHub Repository**: The source code for Reken is also available on [GitHub Reken project page](https://github.com/hbroek/reken). You can clone or download the repository to access the library files. You can find the minified / compressed files in the `dist` folder.

## 2.2 Including Reken in Your Web Project

Once you have the Reken library file, you need to include it in your HTML documents. Here's how you can do that:

### 2.2.1 Using a Script Tag

The most common way to include Reken in your project is by using a `<script>` tag. Add the following code at the bottom of your HTML document, just before the closing `</html>` tag:

```html
<!DOCTYPE html>
<html>
 <head>
 <!-- Your HTML document's head content -->
 </head>
 <body>
 <!-- Your HTML content -->
 </body>
 <!-- Include the Reken library -->
 <script src="path/to/reken.js"></script>
</html>
```

Replace `"path/to/reken.js"` with the actual path to the Reken library file. This script tag loads the Reken library and makes it available for use in your web pages.

### 2.2.2 Using a Content Delivery Network (CDN)

If you prefer to use a CDN, you can directly link to the Reken library. Here's how you can do that:

```html
<!DOCTYPE html>
<html>
 <head>
  <!-- Your HTML document's head content -->
 </head>
 <body>
  <!-- Your HTML content -->
    
 </body>
 <!-- Include latest Reken version from a CDN -->
 <script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```

In this example, we're using the jsdelivr CDN to link to the latest version of Reken. You can also reference a specific Reken version. For example `https://cdn.jsdelivr.net/gh/hbroek/reken@0.14.0/dist/reken.min.js` references Reken version 0.14.0.

**Which file do I load?**

| File | What it is | Use it for |
|---|---|---|
| `dist/reken.min.js` | The whole library as one minified classic script, with `.gz` and `.br` copies. It includes everything: `await` in handlers, `data-import`, `data-stream` and `reken.hold()`. **There is no separate async build.** | A `<script src>` tag. This is what most pages use. |
| `dist/reken.mjs` | A small ES module that loads `reken.min.js` and exports `reken`. | `import reken from '.../dist/reken.mjs'` in a module script. Cross-origin imports work from `reken.dev` and jsDelivr, which send CORS headers. |
| `src/reken.js`, `src/reken.mjs` | The readable source and its module entry. | Development and debugging. |

`dist/SHA256SUMS` lists the SHA-256 checksum of these files for every build, so you can check what you have downloaded (`sha256sum -c SHA256SUMS`). `reken.version` tells you which build runs. Reken versions have three digits, such as `0.14.0`, and the release tags look like `v0.14.0`.


### 2.2.3 Using Reken as an ES Module

If your page already uses JavaScript modules, you can import Reken from a module script instead of using a classic script tag:

```html
<script type="module">
 import reken from './src/reken.mjs'
 console.log(reken.version)
</script>
```

`reken.mjs` loads `reken.js` and returns the `reken` object. Reken itself keeps running as a classic script that publishes itself on the global object, so the attributes in your page work the same way. The release build contains the same entry file, pointing at the minified library.

A module script is deferred, so Reken starts after the page has been parsed. Reken waits for the page to finish loading before it starts when a module script is present. See section 6.7 for what to do when a module must be ready before Reken starts, and section 4.22 for loading modules with `data-import`.

## 2.3 Verifying the Installation

To ensure that Reken has been successfully added to your project, you can perform a simple test. In your HTML document, add a `<script>` tag with the following code:

```html
...
<script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
<script>
  console.log(reken.version);
</script>
```

When you load this web page in your browser, the Reken library will output its version number to the browser's console. This confirms that Reken is correctly included and available for your project.

## 2.4 Browser Support

Reken relies on modern JavaScript features and ES6 syntax. As a result, it is supported in modern web browsers, including:

- Google Chrome
- Mozilla Firefox
- Apple Safari
- Microsoft Edge

It's essential to keep this in mind, especially if you're working on projects that may need to support older browsers. You may need to provide alternative solutions with older browser versions.

## 2.5 Upgrading Reken

Reken is actively developed, and updates are periodically released to enhance its features and address any issues. When a new version of Reken becomes available, consider upgrading to benefit from these improvements.

To upgrade Reken, you can follow the installation process outlined earlier but replace the existing Reken library file with the latest version. Check the official Reken website or the source repository for release notes and instructions related to specific version updates.

In the following chapters, you will dive deeper into using Reken's features and attributes to create dynamic web pages. Chapter 3 will introduce you to the core concepts and attributes of Reken, which are essential for understanding how Reken simplifies the process of building dynamic web applications.

Now that you have successfully installed Reken, explore its core concepts and attributes in the upcoming chapter.



# Chapter 3: Basics

In this chapter, we'll cover the fundamental aspects of Reken, which will serve as the building blocks for creating dynamic and interactive web pages. You'll learn about Reken attributes, creating your first dynamic element, conditional rendering, handling user input, and working with REST APIs using Reken's powerful features.

## 3.1 Understanding Reken Attributes

Reken attributes are the essential features that empower HTML elements to become dynamic and responsive. These attributes offer a simple and efficient way to bind dynamic content, styles, and behaviors to your HTML elements without the need for complex JavaScript code. Let's explore the primary Reken attributes.

### 3.1.1 data-text

The `data-text` attribute is used to update an HTML element's `textContent` with an evaluated template string. It's a fundamental attribute for dynamically changing the text content of an element based on JavaScript variables.

**Example:**
```html
 <p data-text="Hello, ${name}"></p>
```

In this example, the content of the `p` element is dynamically updated to display a greeting such as "Hello, World!" using the value of the `name` JavaScript variable.

### 3.1.2 data-html

The `data-html` attribute allows you to update the `innerHTML` of an HTML element with an evaluated template string. It's a powerful tool for inserting dynamic HTML content into an element.

**Example:**
```html
 <div data-html="<em>${textToEmphasize}</em> and <strong>${strongText}</strong>"></div>
```

In this case, the `data-html` attribute dynamically inserts HTML content into the `div` element based on JavaScript variables `textToEmphasize` and `strongText`.

### 3.1.3 data-value

The `data-value` attribute is essential for binding a JavaScript variable to an input element, providing two-way data binding. It supports various input types, including text, number, checkbox, radio, and file.

**Example:**
```html
 <input type="text" data-value="userInput"/>
```

In this instance, the `data-value` attribute binds the `userInput` variable to a text input field, allowing the input to update the variable's value.

### 3.1.4 data-style

The `data-style` attribute is used to update the `style` attribute of an HTML element with an evaluated template string. It's a convenient feature for dynamically changing CSS styles based on JavaScript variables.

**Example:**
```html
 <button data-style="background-color: ${buttonColor}; color: ${buttonTextColor};">buttonText</button>
```

Here, the `data-style` attribute dynamically modifies the button's background and text colors based on JavaScript variables.

### 3.1.5 data-attr-[attr]

The `data-attr-[attr]` attribute dynamically sets the value of any HTML element's attribute using an evaluated template string. It's particularly useful for updating attribute values.

**Example:**
```html
 <button data-attr-title="${titleText}">I have a title</button>
```

In this example, the `data-attr-title` attribute dynamically modifies the `title` attribute of the `button` element based on the value of the `titleText` JavaScript variable.

These core Reken attributes are the foundation for creating dynamic web pages. As you progress through this chapter, you'll explore their usage in various scenarios.

## 3.2 Creating Your First Dynamic Element

Now that you have an understanding of Reken attributes, let's create your first dynamic element. We'll begin with a simple example using the `data-text` attribute to update the content of an HTML element.

### 3.2.1 Creating a Dynamic Greeting

Imagine you want to create a dynamic greeting that welcomes the user by their name. Follow these steps to create your first dynamic element:

**Step 1: Set up your HTML structure.**

```html
<!DOCTYPE html>
<html>
<head>
 <title>My Dynamic Greeting</title>
</head>
<body>
 <p data-text="Hello, ${name}"></p>
</body>
 <script></script>
 <script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```

In this example, we've established a basic HTML structure with a `p` element. The `data-text` attribute is utilized to insert a dynamic greeting.

**Step 2: Create JavaScript variables.**

Now, let's create JavaScript variables to store the dynamic data. You can include this script tag just before the closing `</body>` tag in your HTML document.

```html
<script>
 let name = 'Alice';
</script>
```

Here, we've defined the `name` variable with the value 'Alice'.

**Step 3: Import reken.js.**

```html
<!DOCTYPE html>
<html>
<head>
 <title>My Dynamic Greeting</title>
</head>
<body>
 <p data-text="Hello, ${name}"></p>
</body>
 <script>
  let name = 'Alice';
 </script>
 <script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```

**Step 4: Open the HTML in a web browser.**

Save your HTML file and open it in a web browser. You should see a greeting message like "Hello, Alice" displayed on the page.

Congratulations! You've successfully created your first dynamic element using Reken's `data-text` attribute. As you can see, Reken attributes make it easy to incorporate dynamic content into your web pages without complex JavaScript code.

In the following sections, we'll explore more advanced scenarios, including conditional rendering, handling user input, and working with REST APIs, all using Reken attributes.

## 3.3 Conditional Rendering

Conditional rendering is a powerful feature that enables you to show or hide elements based on specific conditions. Reken provides the `data-if` attribute for accomplishing this. Let's dive into conditional rendering.

### 3.3.1 Basics of Conditional Rendering

Conditional rendering allows you to display or hide elements based on the evaluation of a condition.

Here's how the `data-if` attribute works:

1. **Using Boolean Expressions:**

   You can use a boolean expression as the value of the `data-if` attribute. When the expression evaluates to `true`, the element is shown, and when it evaluates to `false`, the element is hidden (by setting `display: none`).

   **Example:**
   ```html
    <div data-if="x > 0">This element is shown when x is greater than 0.</div>
   ```

2. **Using CSS Classes:**

   In addition to simple showing and hiding, you can specify a classname followed by a colon (`:`) and then a boolean expression. When the expression is `true`, the classname is added to the element, and when it's `false`, the classname is removed.

   **Example:**
   ```html
    <div data-if="isVisible:showElement">This element will have the 'showElement' class when isVisible is true.</div>
   ```

   This allows you to control the visibility and styles of elements using CSS classes, which is especially useful for handling animations based on class changes.

### 3.3.2 Conditional Rendering in Practice

Let's explore some real-world examples of conditional rendering using the `data-if` attribute:

**Example 1: Showing an Element Based on a Condition**

Suppose you want to show a message to the user when a specific condition is met. Here's how you can do it:

```html
<div data-if="unreadMessages.length>0">You have unread messages!</div>
```

In this case, the message "You have unread messages!" will only be displayed if the JavaScript array `unreadMessages` has items.

**Example 2: Applying CSS Classes for Animation**

You can use conditional rendering with CSS classes to add animations to elements. For instance, you can create a simple fade-in effect:

```html
<div data-if="fade-in:isVisible">This element will fade in when isVisible is true.</div>
```

In your CSS, you can define the `fade-in` class to include animation properties, creating a smooth transition effect.

Conditional rendering with the `data-if` attribute is a valuable tool for creating responsive and interactive web pages.

## 3.4 Render Iterations

Looping over expressions that can iterate with the `data-for` attribute is a powerful Reken render feature. 

**Example 1: Render 5 div's**

The simplest expression to loop over is just a number or a javascript variable that represents a number. For example you can render 5 divs with the index.
```html
<div data-for="loopVar:5">
 <div data-text="${loopVar.index}"></div>
</div>
```

**Example 2: Render a list of li's from the contents of an array**

Providing an array as the expression allows you to loop over the elements of the array. For example you can render 3 LI's with the item property of the loopVar.

```html
<script>
 let myArray = ['John', 'Tracy', 'Taylor'];
</script>
<ul data-for="loopVar:myArray">
 <li data-text="${loopVar.item}"></li>
</ul>
```

Iterating over collection-based data structures with `data-for` is a powerful feature to display HTML lists, tables and grids.

## 3.5 Handling User Input

Handling user input is a critical aspect of building interactive web applications. Reken simplifies this process by providing the `data-value` attribute, which allows you to bind JavaScript variables to input elements for two-way data binding.

### 3.5.1 Binding Input Elements

The `data-value` attribute is used to bind a JavaScript variable to an input element, ensuring that changes in the input element are reflected in the variable and vice versa. This is incredibly useful for creating forms and interactive elements.

Here's how it works:

```html
<input type="text" data-value="userName"/>
```

In this example, the `data-value` attribute binds the `userName` variable to the input field. Any changes made in the input field will automatically update the `userName` variable, and changes to the variable will be reflected in the input field.

### 3.5.2 Supported Input Types

Reken's `data-value` attribute supports various input types, including:

- `text`: For text input fields.
- `number`: For numeric input fields.
- `checkbox`: For checkboxes.
- `radio`: For radio buttons.
- `file`: For file input fields, allowing you to handle file uploads.
- `range`: For range input fields.
- `select`: For select elements.
- And more...

The `data-value` attribute provides seamless handling and binding for input elements like checkboxes, radio buttons, and select elements.

### 3.5.3 File Upload Handling

The `data-value` attribute for file input fields makes file uploads easy to handle. When you bind a JavaScript variable to a file input element, the variable contains the `File` object of the uploaded file. This object includes properties such as `name`, `size`, `lastModified`, `type`, and `data`. The `data` property has the deserialized content of the file.

You can even specify a transform function to handle non-JSON file formats. The transform function receives the uploaded text and the `File` object, allowing you to deserialize the file as needed. This feature is particularly valuable when working with XML, CSV, or other data formats.

Handling user input with the `data-value` attribute simplifies creating forms, collecting user data, and making web applications interactive.

## 3.6 Working with REST APIs

Interacting with RESTful APIs is a common task in web development. Reken streamlines this process with the `data-rest` attribute, enabling you to dynamically load data from REST endpoints and update your web page.

### 3.6.1 Retrieving Data from REST Endpoints

The `data-rest` attribute is used to fetch data from a REST API endpoint and store it in a JavaScript variable. It's a powerful tool for populating your web pages with dynamic data.

Here's how you can use the `data-rest` attribute:

```html
<div data-rest="userData:json/user/jsmith.json"></div>
```

In this example, the `data-rest` attribute fetches user data from the `/api/user/jsmith.json` endpoint and stores it in the `userData` JavaScript variable. When the REST call is complete, the variable contains an object automatically created from the JSON response data.

### 3.6.2 Handling REST API Call Status

Reken makes it easy to handle the status of REST API calls. It automatically adds classes to the element with the `data-rest` attribute based on the status of the call:

- `reken-rest-busy`: Added during the API call.
- `reken-rest-done`: Added when the call is completed successfully.
- `reken-rest-error`: Added in case of an error.

You can use these classes to change the appearance or behavior of elements on your page, providing feedback to users about the status of the API call.

### 3.6.3 Parameterizing REST Calls

The `data-rest` attribute allows you to parameterize your REST API calls using an evaluated template string. This means you can construct the API endpoint URL with dynamic values.

**Example:**

```html
<div data-rest="userData:/json/user/${userId}"></div>
```

In this example, the `${userId}` placeholder is replaced with the actual value of the `userId` variable when the API call is made. When the value of `userId` changes, the REST API call is automatically executed again.

Working with REST APIs using Reken's `data-rest` attribute simplifies data retrieval and updates, making your web applications more dynamic and responsive.

In this chapter, we've covered the basics of Reken, including the core Reken attributes, creating dynamic elements, conditional rendering, handling user input, and working with REST APIs. These foundational concepts will be essential as you build dynamic and interactive web applications with Reken.



# Chapter 4: Reken Attribute Reference

This chapter will dive deeper into Reken's attributes and explore their functionality. These attributes provide the building blocks for creating dynamic and interactive web pages. Understanding how each attribute works and how to use them effectively is crucial for harnessing the power of Reken.

## 4.1 data-text

**Syntax:**

**`data-text`="[template string]"**

The `data-text` attribute allows you to update the `textContent` of an HTML element with an evaluated template string. This attribute is commonly used for rendering dynamic text content. The syntax of the template string is compatible with the javascript template string expressions. 

**Example:**
```html
<p data-text="Hello, ${userName}!"></p>
```

In this example, the text content of the `<p>` element will be updated with the value of the `userName` JavaScript variable.

>**Note:** Since `data-text` is updating the HTML Element's `textContent`, It is considered a **safe** DOM update, even when using untrusted data.*

>*Warning: Any (text/HTML) content of the HTML element with the `data-text` attribute is overridden.*

**Example:**
```html
<p data-text="Hello, I win">This will be overridden by the data-text's expression</p>

<p data-text="Hello, I win as well">This text will be overriden as well, but the child elements stay
 <h1>
  <span>Child elements are not overriden.</span>
 </h1>
</p>
```

## 4.2 data-html

**Syntax:**

**`data-html`="[template string]"**

The `data-html` attribute enables you to update the `innerHTML` of an HTML element with an evaluated template string. It's useful when you want to inject dynamic HTML content into an element. The syntax of the template string is compatible with the javascript template string expressions. 

**Example:**
```html
<div data-html="<em>${empVar}</em> - <span>${descVar}</span>"></div>
```

Here, the `<div>` element's content will be replaced with the HTML content generated with the `empVar` and `descVar` variables.


>*Warning: Since `data-html` is updating the HTML Element's `innerHTML`, it is considered a **UNSAFE** DOM update. Use with caution!*

>*Warning: Any (text/HTML) content of the HTML element with the `data-html` attribute is overridden* 

**Example:**
```html
<div data-html="<h1>Hello, I win</h1>">This will be overridden by the data-text's expression</div>

<div data-html="<h1>Hello, I win as well</h1>">
 <h1>
  <span>the h1 and span tags will be overridden by the data-html's expression as well.</span>
 </h1>
</div>
```


## 4.3 data-value

**Syntax:**

**`data-value`="[variable name]"**


The `data-value` attribute is used for binding a JavaScript variable to an input element, creating two-way data binding. It supports various input types, such as text, number, checkbox, radio, file, and more. The event used to update the bind value is the `change` event, except for input type `range` and `textarea` which use the `input` event. 


### 4.3.1 type='text'

With input types `text` and similarly `search`, `email`, `password`, `tel` and `url` all bind to a string. They differ in that they have some validation and/or additional affordances on the control.

When using the `data-value` attribute the javascript string value will be applied to the input control and when the value is changed in the input control, the variable gets updated.

**Example:**

```html
<input type="text" data-value="userName"/>
```

Likewise with the input type number field, but instead of binding a string value, we bind a integer or number value. The input control typically has additional affordance to increment or decrement the value.

### 4.3.2 type='number'

**Example:**

```html
<input type="number" data-value="age"/>
```

When the user interacts with the input field, the `age` variable will be updated automatically, and changes to the variable will be reflected in the input field.

### 4.3.3 type='date'

With input types `text` and similarly `datetime-local`, `month`, `time`, and `week` all bind to a string representing date and/or time. They differ in that they have some validation and/or additional affordances on the control.

>**Note:** It is important to initialize the variable with a string value that is compatible with the date format that is expected.

**Example:**

```html
<input type="date" data-value="birthday"/>
```

When the user interacts with the input field, the `birthday` variable will be updated automatically, and changes to the variable will reflect in the input field.

### 4.3.4 type='color'

Input type `color` binds to a string representing the hex value of a color.

>**Note:** It is important to initialize the variable with a string value that is empty or a six-digit RGB hex-value preceded with a `#`. i.e. `#762828`


**Example:**

```html
<input type="color" data-value="favoriteColor"/>
```

When the user interacts with the input field, the `favoriteColor` variable will be updated automatically, and changes to the variable will be reflected in the input field.

### 4.3.5 type='range'

Input type `range` binds to an integer variable. As mentioned earlier, when binding a variable to a `type=range` input control, the variable gets updated through an `input event`. This means that user manipulates the range control (typically via slider control), and the bound variable updates instantly. Not when he finishes. The advantage is that the UI can react to the updating variable in real time.


**Example:**

```html
<input type="range" data-value="age"/>
```

When the user moves the slider with the input field, the `age` variable will be updated automatically, and changes to the variable will be reflected in the input field.

### 4.3.6 type='radio'

A radio input control works in concert with other radio input controls, which are grouped by the same `name` attribute (a set). The function of the radio controls is to have the user select one of the values. By clicking an unselected value, it is selected, and the previously selected value is deselected. To bind the set of radio controls to a javascript value, specify on each of the radio controls a `data-value` with the same variable name.

**Example:**

```html
<input type="radio" name="gender" value="female" data-value="genderValue"/>
<input type="radio" name="gender" value="male" data-value="genderValue"/>
<input type="radio" name="gender" value="other" data-value="genderValue"/>
```

When the user selects one of the radio controls, the `genderValue` variable will be updated automatically with the `value` specified in the control, and changes to the variable will be represented by the appropriate radio control being checked.

### 4.3.7 type='checkbox'

The checkbox input control can be bound in two ways.

First, similar to the radio input control, the checkbox can work in concert with other checkbox input controls grouped by the same `name` attribute (a set). The function of the checkbox controls is to have the user select zero, one, or more of the values.

**Example:**

```html
<input type="checkbox" name="allergies" value="nuts" data-value="allergyValues"/>
<input type="checkbox" name="allergies" value="dust" data-value="allergyValues"/>
<input type="checkbox" name="allergies" value="bees" data-value="allergyValues"/>
```
When the user selects one or more of the checkboxes, the `allergyValues` variable will be updated automatically with the values specified in the controls by an array, and changes to the variable array will be represented by the appropriate checkboxes being checked.

Second, the checkbox can work by itself (i.e,. no `name` attribute). In this case, its `data-value` is bound to a `boolean` variable.

**Example:**

```html
<input type="checkbox" data-value="vegetarianValue"/>
```

When the user selects the checkbox, the `vegetarianValue` variable will be automatically set to `true`, and when unchecked, set to `false`. Changes to the boolean variable will either check or uncheck the checkbox depending on the boolean value it is set to.

### 4.3.8 type='file'

Input type `file` data binding works a slightly differently than the other input controls. It is not a 2-way binding. It is a 1-way binding. The user picks a file, and then the binding variable gets updated with a File object. The File object will contain at least a `data` property which is the object representation of the JSON string that is loaded.

When the user chooses a file, the `fileObject` variable will be updated with information about the file. It will be populated with the following properties:

* `name`: name of the file.
* `lastModified`: date the file was last modified.
* `size`: the size of the file.
* `data`: the object representing the JSON from the file.

By default, the `type=file` input control data binding assumes the loaded file is a valid `JSON` representation. If it is not, you can specify a reference to a transformer function in the `data-value` attribute. 

**Example:**

```html
<input type="file" data-value="fileObject:csvConverter" accept=".csv">
```

After the user selects a CSV file the csvConverter function is called with the arguments: `content` and `fileObject`; the csvConverter function should return a javascript object or array representing the CSV content.

**Example:**

```javascript
/* Simple csv to array of objects converter */
function csvConverter(contentText, fileObject) {
  return contentText.split('\n')
    .map((csvRow)=>csvRow.split(',')
      .reduce((obj, field, index)=>{obj['f'+index]=field;return obj}, {}));
}
```

### 4.3.9 textarea

By binding a value to the textarea control, the string variable gets updated in realtime. 

**Example:**

```html
<textarea data-value="comment"></textarea>
```

When the user interacts with the textarea field, the `comment` variable will be updated in real time, and changes to the variable will be reflected in the input field.

### 4.3.10 select

When a variable is bound to a `select` element, the variable will get populated with the value of the option the user picks.

**Example:**

```html
<select data-value="genderValue">
 <option value="male">Male</option>
 <option value="female">Female</option>
 <option value="other">Other</option>
</select>    
```
In this example, the `data-value` attribute is set on a `select` element with the javascript variable `genderValue`. When the user picks one of the three values from the `option` tags, it will be reflected in the `genderValue` attribute.

## 4.4 data-style

**Syntax:**

**`data-style`="[template string]"**

With the `data-style` attribute, you can update the `style` attribute of an element using an evaluated template string. This is particularly helpful for dynamically modifying CSS styles.

**Example:**

```html
<div data-style="width:${width}px;height:${height}px;background;lightgreen"></div>
```

In this example, the width and height of the `<div>` element will be set based on the value of the `width` JavaScript variable. The background is set with a regular style setting.

## 4.5 data-attr-[attr]

**Syntax:**

**`data-attr-[attrName]`="[template string] | [boolean expression]"**

The `data-attr-[attr]` attribute allows you to set any HTML element’s attribute value dynamically. You can update the attribute with a template string.

**Example:**

```html
<img data-attr-src="img/${imageUrl}" width="120"/>
```

Here, the `src` attribute of the `<img>` element will be set to the value of the `imageUrl` JavaScript variable. We set the width of the image to 120 pixels.

Boolean HTML attributes such as `disabled`, `readonly` etc should be bound to a boolean variable.

**Example:**

```html
<button data-attr-disabled="isDisabled">Click</button>
```

When the `isDisabled` variable is true, then the `disabled` HTML attribute is set on the `button` component, preventing the user from clicking it.

## 4.6 data-class

**Syntax:**

**`data-class`="[classname](:[boolean expression])"**

The `data-class` attribute adds or removes CSS classes based on a boolean expression. A colon separates it, and the class is applied when the expression is `true` and removed when `false`.

**Example:**

```html
<div data-class="highlight:grade>7">John Smith</div>
```

The `highlight` class will be added to the `<div>` element when the `grade` variable is larger than 7.

You can add multiple class expressions in one `data-class` by separating them with a semicolon.

**Example:**

```html
<div data-class="bolded:isBold;cursive:isCursive">...</div>
```

The `bolded` class will be added to the `<div>` element when the `isBold` variable is `true`, and the `cursive` class is added when the `isCursive` variable is true.

There is also a short form for defining `data-class` expressions. To define this specify a boolean variable name. The class will have the same name as the variable.

**Example:**

```html
<div data-class="halted">...</div>
```

The `halted` class will be added to the `<div>` element when the `halted` javascript variable is `true`.


## 4.7 data-if

**Syntax:**

**`data-if`="([classname]:)[boolean expression]"**

The `data-if` attribute is used for conditional rendering. It shows or hides an element based on a boolean expression. When an element is hidden with a false boolean expression, all of its descendant elements are hidden, and their Reken attributes are not executed as either.

**Example:**

```html
<div data-if="isLoggedIn">Logged In</div>
```

The `<div>` element will only be displayed if the `isLoggedIn` variable is `true`.

A class name preceding the expression can be provided to control how an element is shown.

**Example:**

```html
<div data-if="fadein:isActive" class="hidden">is Active</div>
```

The `<div>` element has a class 'hidden' to display it off screen. The `data-if` adds a class `fadeIn` when the `isActive` variable is `true`, animating the element in view.

>**Note:** It is the developer's responsibility to indicate that the `div` is inactive. All the descendant elements with `Reken` attributes are inactive too. Even if they may be visible.

## 4.8 data-for

**Syntax:**

**`data-for`="[iteratorVariable]:[integer]|[iterable object]:(endIndex)|(startIndex:endIndex)"**

The `data-for` attribute is used for creating repeating elements. It takes a variable name, followed by a colon, and an iterable JavaScript object or a number. All children of the element are replicated according to the iterable object's length or the specified number.

**Do not name the loop variable `e`.** In an event handler (`data-action`, `data-on-*`, `data-value`) `e` is the event, so a loop that contains a handler cannot also have a loop variable named `e`. Reken stops with an error that names the loop and the element. Use another name, such as `v`.

**Example:**

```html
<div data-for="vrb:5">
 <span>*</span>
</div>
```

This example generates five spans, each containing an asterisk.

During iteration, the variable name contains a property `index`. With the `index` property, you have access to a zero-based index of the current element.

**Example:**

```html
<div data-for="vrb:5">
 <span data-text="${vrb.index}"></span>
</div>
```

In this example, we are using the variable's `index` property to set the text with the current index number of the `span`,

When an array is specified to iterate over, the iterator variable also contains an `item` property that contains the current array element.

**Example:**

```html
<script>const fruits = ['apple', 'orange', 'peach']</script>
<ul data-for="fruit:fruits">Fruits
 <li data-text="${fruit.item}"></li>
</ul>
```

In this example, we are using the `fruit` variable's `item` property to set the current array value on the `li`,

Elements with `data-for` can be nested, creating nested loops.

**Example:**

```html
<script>
 const movies = [
  { name: 'Lord of the Rings', rating: 5 },
  { name: 'Harry Potter', rating: 2 },
  { name: 'Avatar', rating: 4 }
 ]
</script>
...
<section data-for="movie:movies">
 <div>
  <h1 data-text="${movie.item.name}"></h1>
  <div data-for="tomato:movie.item.rating">
   <span>*</span>
  </div>
 </div>
</section>
```

In this example, we use the iterator variable `movie`'s `item` property to create an `h1` element with the movie name. A second loop uses the `rating` property to render the number of stars.

When the `data-for` attribute has an optional 3rd parameter endIndex specified, it will stop the for-loop at that position.

when a 3rd and 4th parameter is specified. The 3rd argument is the startIndex, and the 4th argument is the endIndex. In this case, there is also an `itemIndex` property available on the `iteratorVariable`. It represents the actual array index.

**Example:**

```html
<script>
const insects = [
 'butterfly',
 'spider',
 'lady bug',
 'mosquito',
 'fly',
 'tick',
]
</script>
...
<ol data-for="insect:insects:3">Insects
 <li data-text="${insect.item}"></li>
</ol>
```
In this example above, we only show a maximum of 3 li's based on the more extended insects array. 

**Example:**

```html
<script>
const pictures = [
 '10001.jpg',
 '10020.jpg',
 '10003.jpg',
 '10017.jpg',
 '10006.jpg',
 '10013.jpg',
 '10009.jpg',
 '10011.jpg',
]
let firstPicture = 0;
</script>
...
<section data-for="picture:pictures:firstPicture:firstPicture+3">
 <img
 data-attr-src="photos/${picture.item}"
 data-attr-alt="Picture ${picture.itemIndex}"
 width="200"
/>
</section>
<button type="button"
 data-action="firstPicture=firstPicture-1;"
 data-attr-disabled="firstPicture==0"
>Prev</button>
<button type="button"
 data-action="firstPicture=firstPicture+1;"
 data-attr-disabled="firstPicture==pictures.length-3"
>Next</button>
```
In this example, we show three pictures at a time from the pictures array. With the Next and Prev buttons, we scroll through the pictures. When the end or beginning of the array is reached, the appropriate buttons are disabled.

## 4.9 data-action

**Syntax:**

**`data-action`="[code to execute]"**

The `data-action` attribute allows you to execute JavaScript code responding to a click event. Basically, it is a convenience wrapper around a native `click` event handler, which also invokes the `Reken` model to execute.

**Example:**

```javascript
<script>
let counter = 0;
</script>
```

```html
<button data-action="counter=counter+1">Increment</button>
<output data-text="${counter}"></output>
```

When the button is clicked, the `counter` variable is increased by `1`. The `output` Element is updated with the new `counter` value. 

You can access the native event details through the `e` variable in the event handling code. With the event object methods such as `stopPropagation` and `preventDefault`, the flow of the event can be changed.

**Example:**

```html
<button data-action="console.log(e);e.preventDefault();">Log Event Object</button>
```

After the button is clicked, the native click event is logged on the console. The default click behavior is prevented with the `preventDefault` call.

### Using await in an event handler

When the code contains `await`, Reken runs it as an async handler. The state that was set before the first `await` is shown right away, and the page is updated again when the handler has finished.

**Example:**

```html
<button data-action="saving=true; status='Saving...'; await save(); status='Saved'; saving=false">Save</button>
<output data-text="${status}"></output>
```

```javascript
<script>
let status = 'Ready'
let saving = false

async function save() {
 await new Promise(resolve => setTimeout(resolve, 1500))
}
</script>
```

The output shows `Saving...` immediately and `Saved` after 1.5 seconds. You do not need `reken.force_calculate()`.

While an async handler is waiting, Reken also redraws the page whenever the browser is about to paint, at most every 50 milliseconds. Variables that an async function changes between its own `await` calls are therefore visible as they change, for example to show the progress of a loop or text that streams in. When the last waiting handler has finished, the redrawing stops. A hidden browser tab does not paint, so it is not redrawn.

A few things to know:

* The same applies to `data-on-*`, `data-timer` and `data-interval`. Code with `await` in a `data-interval` starts a new run on every tick, also when the previous run has not finished.
* If an awaited promise is rejected, Reken logs the error with `console.error`, keeps the state that was set before the `await`, and the page keeps working. The code after the failed `await` does not run.
* Only code that contains `await` gets this behavior. An action such as `data-action="load()"` that starts an async function without awaiting it is updated once, when the click is handled. Write `await load()` to follow it until it is done.
* In a component, an async handler works with its own copy of the component state. It saves that state at the first `await` and when it finishes. If something else changes the same component variable while the handler is waiting, the handler's value replaces it at the end.

## 4.10 data-on-

**Syntax:**

**`data-on-[event]`="[code to execute]"**

The `data-on-` attribute is similar to `data-action` but is used for executing JavaScript code in response to any native event. Identical to the `data-action` attribute, the `e` variable provides access to the event details.

**Example:**

```javascript
<script>
let x = y = 0;
</script>
```

```html
<div
 data-on-mousemove="x=e.clientX;y=e.clientY"
 style="width:200px;height:200px;background:pink;"
>Hover mouse over square
</div>
<output data-text="${x},${y}"></output>
```

This code updates the `x` and `y` variables with the `clientX` and `clientY` properties from the `mousemove` event when mousing over the red `div` square. The `output` element text content gets updated with the new values;

Like with `data-action`, the event flow can be controlled by calling `preventDefault` and/or `stopPropagation`.

**Example:**

```html
<div data-on-click="console.log('div')">
 <a href="https://www.reken.dev"
  data-on-click="console.log('a href'); e.stopPropagation();e.preventDefault();">
  Click here !
 </a>
</div>
```

This example displays a message on the console when the link is clicked. The call to `preventDefault` prevents the link from being followed. And the call to `stopPropagation` stops the click on the div to be triggered. 

## 4.11 data-timer

**Syntax:**

**`data-timer`="[time in ms]:[start/stop boolean expression]:[code to execute]"**

The `data-timer` attribute allows you to execute JavaScript code after a specified time. It has three parts: the time in milliseconds, a boolean expression to trigger the timer, and the code to execute.

**Example:**

```javascript
let isActive = false;
```
```html
<div data-if="isActive">Message is displayed for 2 seconds.</div>
<button
  data-timer="2000:isActive:isActive=false"
  data-action="isActive=true;">
  Start Message
</button>
```

This code will display the "Message is displayed" `div` for two seconds after the user clicks the "Show Message" `button`. The `button` timer gets started once the `isActive` boolean is set to true. After 2 seconds, the timer executes the code to set the `isActive` boolean to `false`, and the `div` is hidden per its `data-if` attribute,

>**Note** if the boolean trigger expression is still true when the timer is executed, it will start a new timer. The timer can be interrupted by setting the boolean trigger expression to `false`.

## 4.12 data-interval

**Syntax:**

**`data-interval`="[time in ms]:[start/stop boolean expression]:[code to execute]"**

Similar to `data-timer`, the `data-interval` attribute allows you to execute code at regular intervals. It includes the interval time, a boolean expression to start/stop the intervals, and the code to execute.

**Example:**

```javascript
let isRunning = false;
let counter = 0;
```

```html
<div data-interval="1000:isRunning:counter++;" data-text="${counter}"></div>
<button data-action="isRunning=!isRunning;" data-text="${isRunning?'Stop':'Start'}"></button>
```

After the user clicks the "Start" button, the counter will increment every second, represented by the `div` element being updated. The text of the `button` will change to "stop". When the user clicks the "Stop" `button`, the counter will stop.

## 4.13 data-rest

**Syntax:**

**`data-rest`="[variable]:(objectProperty:)[rest template string url]"**

The `data-rest` attribute is used to fetch data from a REST API `url` endpoint and stores it in the JavaScript variable `variable`. It supports parameterization of the endpoint URL and handles the API call automatically by parsing the returned JSON. Specifying an optional `object property` path, a subset of the object can load into the `variable`.

**Example:**

```javascript
let userData = {}
```

```html
<div data-rest="userData:json/person.json"></div>
<output data-text="Name: ${userData.name}"></output>    
```

In this example, data is fetched from `json/person.json` and stored in the `userData` variable.

When only a subset of the object is needed, an optional object path as the 2nd parameter can be provided.

**Example:**

```json
// person.json
{
  "name": "Johny Walker",
  "address": {
    "street": "42 Liquor Rd",
    "city": "Whiskey Town",
    "state": "Kentucky"
  } 
}
```

```javascript
let addressData = {}
```

```html
<div data-rest="addressData:address:/api/person.json"></div>
<output data-text="Street: $(addressData.street}"></output>
<output data-text="City: $(addressData.city}"></output>
<output data-text="State: $(addressData.state}"></output>
```

The REST call populates the `addressData` variable with the `address` subtree from the JSON file. As a result the expressions to get the address data can just specify `addressData.propName` instead of `addressData.address.propName`

When the data load initiated by a `data-rest` attribute is in progress, or finished the element containing the `data-rest` attributes gets updated with status classes:

* `reken-rest-busy` - while a REST call is in progress.
* `reken-rest-done` - after the call has finished successfully
* `reken-rest-error` after the call finished unsuccessfully.

```css
<style>
.reken-rest-busy {
 background: silver;
}
.reken-rest-done {
 background: light-green;
}
.reken-rest-error {
 background: pink;
}
</style>
```

In this example, we show how one could style the Reken Rest status classes. When the data is loading(`data-rest-busy`) the background of the element that contains the `data-rest` attribute displays with a gray background. It displays green (`reken-rest-done`) when it was successful and pink (`reken-rest-error`) when it failed.

## 4.14 data-rest-options

**Syntax:**

**`data-rest-options`="[object variable]"**

The `data-rest-options` attribute allows you to specify options for the Fetch call initiated by the `data-rest` attribute. Note these options are passed into the underlying REST Fetch call. The following options can be set:

* `fetch` - a boolean, when set to true, forces the REST call to execute again.
* all the fetch call options; for example: `method` or `headers`

**Example:**

```javascript
let orderData = {
  customerNumber: 12345,
  products : [
    {id: '3456', amount: 8},
    {id: '5673', amount: 3},
  ]
};
let fetchOptions = {
  fetch: false,
  method: 'POST',
}
let orderResult;

```

```html
<div data-rest="orderResult:/api/orders" data-rest-options="fetchOptions">
 <button data-action="fetchOptions.body=JSON.stringify(orderData);fetchOptions.fetch=true;">Order</button>
</div>
```

In this example, we set up a REST call to `/api/orders` and have the result put in the variable `orderResult`.

We also specify the REST call options with the variable `fetchOptions`. At the start, they have the properties: `fetch` and `method`.

With `fetch` being `false` means not to execute the fetch call yet. And with the `method` set to `POST` means if the call gets executed, use `POST` instead of the default `GET` method.

When the "Order" `button` is pressed, we add a `body` property with the order content and set the `fetch` property to `true` to force the REST call.

It then returns the result of the order API call in the `orderResult` variable. It also resets the `fetch` property to false;

For more control over the results of the REST call, use the options properties:

* `reken_rest_status`: this contains the value `reken-rest-busy` while a REST call is in progress. When the REST call is finished successfully, it contains: `reken-rest-done` and when finished unsuccessful, it contains the value `reken-rest-error`.
* `callback`: when this contains a function reference, it gets called when the REST call finishes. It will pass in 2 arguments: the options object and the initialized JSON object that got loaded when successful.
* `reviver`: If this function reference property is specified, it will do a callback on each loaded object property with the name of the property and the value and return a transformed or untransformed value. This is useful when recreating, for example, Date objects from a JSON Date string.

**Example:**

```javascript
<script>
  let message = 'Loading...'
  let statusOptions = {
      callback: (options, json_object) => {
          message = (options.reken_rest_status==='reken-rest-done' ?
              `Successful; Loaded ${json_object.length} orders` : 
              `Unsuccessful: errorcode: ${options.response.status}-${options.response.statusText}`)
      },
      reviver: (prop_name, prop_value) =>
          prop_name === 'created'?new Date(prop_value):prop_value
  }
  let orders;
</script>
```

```html
<body>
    <main data-rest="orders:array.json" data-rest-options="fetchOptions" >
        <div data-for="order:orders">
            <div data-text="${order.item.id} - ${order.item.created.toDateString()}"></div>
        </div>
    </main>
    <footer data-text="${message}"></footer>
</body>
```

In this example, we set the callback property on the REST options to update the `message` variable when and how the REST call succeeded. 

To convert the `created` values in the JSON file, a reviver property is set with a function that converts all JSDN date strings into Dates but leaves all the other fields untouched.


## 4.15 data-calc

**Syntax:**

**`data-calc`**

The `data-calc` attribute is used to mark a script to have its contents executed every time there is a model update. It helps recalculate formulas or transform data loaded by a REST service.

**Example:**

```javascript
<script>
let fahrenheit = 0;
</script>

<script data-calc>
let celsius = (fahrenheit - 32) * 5 / 9;
</script>
```

```html
<label>Fahrenheit:
  <input data-value="fahrenheit" type="range" min="0" max="140"/>
  <output data-text="${fahrenheit}"></output>
</label>
<hr/>
<label>Celsius:
  <output data-text="${celsius.toFixed(1)}"></output>
</label>
```
In this example the user can choose a value in the Fahrenheit `input range` control, resulting in an updated `fahrenheit` variable. The input control change triggers a model update, which recalculates the `celsius` variable. The updated `celsius` value updates the output control Element's textContent via the `data-text` attribute.

## 4.16 data-route

**Syntax:**

**`data-route`="([classname]:)[routename]([#variable]\)"**


The `data-route` attribute shows or hides parts of a page based on the URL hash. It's handy for creating single-page applications (SPAs) with different views.

A route can also reference a variable by preceding it with a #. In this way, parameterized URLs can be created.

### 4.16.1 Basic routing

**Example:**

```html
<main data-route="">
 <h1>Default page</h1>
</main>
<main data-route="page1">
 <h1>Page 1</h1>
</main>
<main data-route="page2">
 <h1>Page 2</h1>
</main>
<main data-route="page3">
 <h1>Page 3</h1>
</main>
<nav>
 <a href="#/">[ Default ]</a>
 <a href="#/page1">[ 1 ]</a>
 <a href="#/page2">[ 2 ]</a>
 <a href="#/page3">[ 3 ]</a>
</nav>
```

In this example, we define four pages with the `main` tag. With its `data-route` attribute, we specify the hash to access the page. With an empty `data-route` attribute we set a default page that gets shown when there is no or empty hash on the url.

In the `nav`, tag we specify four links to navigate to a specific page. The URL to navigate to a route page consists of the `data-route` value preceded by `#/`

>**Note:** Not that inactive pages are not processed in the UI update cycle.

### 4.16.2 Routing with a class

Like the `data-if` attribute, the `data-route` value can be proceeded by a class name. When a class name is specified, the page is not hidden/shown, but the class is added to the page which is currently routed. This can be useful to animate pages in view.

**Example:**

```html
<style>
  .active {
    background: green;
    color: white;
  }
</style>
```

```html
<main data-route="active:">
 <h1>Default page</h1>
</main>
<main data-route="active:page1">
 <h1>Page 1</h1>
</main>
<main data-route="active:page2">
 <h1>Page 2</h1>
</main>
<main data-route="active:page3">
 <h1>Page 3</h1>
</main>
<nav>
 <a href="#/">[ Default ]</a>
 <a href="#/page1">[ 1 ]</a>
 <a href="#/page2">[ 2 ]</a>
 <a href="#/page3">[ 3 ]</a>
</nav>
```

This example is similar to the previous one, except now, each `data-route` value has the 'active' classname specified.

When the user now routes to the page with that route name, the class `active` is added to the `main` element of the active route. The style class definition for the `active` class makes the background green and the font color white.

### 4.16.3 Routing with parameters,

To create a parameterized page, create a variable containing the parameter value and include it preceded by a hash in the `data-route` attribute.

**Example:**

```javascript
let orderNumber;
```

```html
<main data-route="#orderNumber">
 <label>Order number:
  <output data-text="${orderNumber}"></output>
 </label>
</main>
<ul data-for="iVar:5">Orders:
 <li>
  <a
   data-attr-href="#/${iVar.index+1000}"
   data-text="${iVar.index+1000}">
  </a>
 </li>
</ul>
```

In this example, we create a `main` element that shows an `output` tag that displays the value of the `orderNumber` variable. The example also creates a list of order numbers with links with the `data-for` and `data-attr-href` and `data-text` attributes. When the user clicks on one of the order number links, the page URL gets updated, and the `output` tag displays the selected order number.

## 4.17 data-component

**Syntax definition:**

**`<template data-component="[component name]">`**

**Syntax reference:**

**`<div data-component="[component name]"></div`**

**or**

**`<component-name></component-name>`**

The `data-component` attribute allows you to create reusable components. You define a component in a `template` tag with an attribute `data-component` specifying the name of the component.

A component can then be referenced in a tag referencing the component name using the `data-component` attribute or the component name as a tag.


**Example:**

```html
<html>
<body>
  <hello-world></hello-world>
  or
  <div data-component="hello-world"></div>
</body>
<template data-component="hello-world">
  <div>Hello <b>World</b></div>
</template>
</html>
```

In this example, we define a hello component with a template. The component is named **hello-world** with the template's `data-component` attribute. The content contained by the `template` tag is the actual component. In this case, it contains the text "Hello" followed by a bold tag containing "World".

We can now reference the component with the `hello` tag or an element containing a `data-component` attribute with the value "hello".

>**Note:**
A component can have only **one** HTML Element as a top-level element in a component definition.

**`<slot>`**
Variable content in the component can be specified with the `slot` tag. Any content defined in the `slot` tag will be used as default content.

**Example:**

```html
<html>
<body>
  <hello>John</hello>
  or
  <div data-component="hello"></div>
</body>
<template data-component="hello">
 <div>Hello 
  <b>
   <slot>World</slot>
  </b>
 </div>
</template>
</html>
```

In this example, we create a component called `hello`. It defines a `slot` in the `template`. The `hello` component is referenced twice with both reference syntaxes. The first reference specifies `John` as the slot content. The second reference does not specify `slot` content and, as a result, displays the default `slot` content of `World`.

## 4.18 data-arg-*

**Syntax definition:**

**`<template data-arg-[attribute name](="default value")>`**

**Syntax reference:**

**`<custom-component data-arg-[attribute-name]="[template text|variable]"></custom-component`**

**or**

**`<custom-component attribute-name="[template text|variable]"></custom-component`**

With the `data-arg-*` attribute, a read-only custom component attribute can be defined. A default value can be initialized by specifying a value on the custom component attribute.

An attribute on a custom component can be set by specifying the `data-arg-[component-attribute]=value` or the short form with `component-attribute=value`.

**Example:**

```html
<html>
<body>
 green box
 <color-box data-arg-color="green"></color-box>

 blue box
 <color-box color="blue"></color-box>

 or box with the default color red
 <color-box></color-box>
</body>

<template data-component="color-box" data-arg-color="red">
 <div data-style="background:${color};width:100px;height:100px;">
 </div>
</template>
</html>
```
In this example, we create a `color-box` component with the dimensions 100px by 100px, which has an attribute `color`, that sets background color. The default color is red.

In the example, the `color-box` component is referenced three times. First, with a color **green**, then **blue**, and lastly, without specifying a color, which displays the default color **red**.

Besides string literals, the argument values can also be specified as template strings. 

**Example:**

```javascript
<script>
  let red = 125;
  let green = 20;
  let blue = 200;
</script>
```

```html
<html>
<body>
 <color-box color="rgb(${redColor},${greenColor},${blue})"></color-box>
 <fieldset style="display:flex"><legend>RGB color picker</legend>
  <label>Red:<input type="range" min="0" max="255" data-value="red"/></label>
  <label>Green:<input type="range" min="0" max="255" data-value="green"/></label>
  <label>Blue:<input type="range" min="0" max="255" data-value="blue"/></label>
 </fieldset>
</body>
<template data-component="color-box" data-arg-color="red">
 <div data-style="background:${color};width:100px;height:100px;">
 </div>
</template>
</html>
```
In this example we use the same `color-box` component as in the previous example. But now we pass in a template string that constructs an `RGB` color definition. The RGB colors are based on the `red`, `green`, and `blue` javascript variables. The example also defines a range input control for each color. With these controls, the user can tweak the color displayed in the `color-box` component.

Lastly, a variable can be passed into as an attribute variable. This variable must exist during the Reken initialization phase of the page; if it does not, it will be considered a string literal.

**Example:**

```javascript
<script>
  let hexColorValue = '#FF0000';
</script>
```

```html
<html>
<body>
<color-box color="hexColorValue"></color-box>
 <label>Red:<input type="color" data-value="hexColorValue"/></label>
</body>
<template data-component="color-box" data-arg-color="red">
 <div data-style="background:${color};width:100px;height:100px;">
 </div>
</template>
</html>
```

In this example, we pass in the javascript variable `hexColorValue` into the `color` attribute of the `color-box` component. In the example, the color input control allows the user to change the `hexColorValue`.

## 4.19 data-bind-*

**Syntax definition:**

**`<template data-bind-[attribute name]></template>`**

**Syntax reference:**

**`<custom-component data-bind-[attribute-name]="[variable]"></custom-component`**

**or**

**`<custom-component attribute-name="[variable]"></custom-component`**

With the `data-bind-*` attribute, a custom component bindable attribute can be defined. With a bindable attribute, a custom component can modify the variable's value.

A bindable attribute on a custom component can be set by specifying the `data-bind-[component-attribute]=value` or the short form with `component-attribute=value`.

s**Example:**

```javascript
<script>
  let chosenColor = '';
</script>
```
```html
<html>
<body>
 <color-chooser color="chosenColor"></color-chooser>
 <hr/>
 <label>Color:
  <output data-text="${chosenColor}"></output>
 </label>
</body>

<template data-component="color-chooser" data-bind-color>
  <div style="display:flex; gap:0.25em;">
    <color-button color="blue" pickedcolor="color"></color-button>
    <color-button color="green" pickedcolor="color"></color-button>
    <color-button color="red" pickedcolor="color"></color-button>
  </div>
</template>

<template data-component="color-button" data-arg-color data-bind-pickedcolor>
  <button
    type="button"
    data-style="background-color:${color};color:white;"
    data-text="${color}" data-action="pickedcolor=color">
  </button>
</template>

</html>
```
In this example, we create two components: `color-button` and `color-chooser`.

`color-button` has an argument that takes the color the `color-button` represents. It also has a `pickedColor` bindable attribute, which updates with the `color-button`'s color when the button is pressed.

The `color-chooser` component has a `chosen-color` bindable attribute. It is set on the `pickedColor` bindable attribute of the `color-button`. There are three `color-button`s declared in the `choosen-color` component. When one of the buttons is pressed, the `choosenColor` variable, which is bound to the `color` bindable attribute on the `color-chooser`, gets updated, and the `output` gets updated.

## 4.20 data-include

**Syntax:**

**`<div data-include="[html url]"></div>`**

The `data-include` attribute allows you to import external HTML files into your document, making it easier to manage Reken component libraries and common HTML fragments.

**Example:**

```html
<html>
<body>
 <hello></hello>
 <goodbye></goodbye>
</body>
<div data-include="./sectioncomponents.html"></div>
</html>
```

```html
<!--components.html-->
<template data-component="hello">
  <h1>Hello!</h1>
</template>
<template data-component="goodbye">
  <h1>Goodbye!</h1>
</template>
```

In this example, we create a component.html file. It contains the component definitions of the `hello` and `goodbye` components.

The main HTML code loads the **components.html** file with the `data-include` attribute and references the `hello` and `goodbye` components with the shorthand notation `<hello>` and `<goodbye>` tags.

## 4.21 data-ref

**Syntax:**

**`data-ref="javascript variable"`**

The `data-ref` attribute is used to specify a variable name to which Reken assigns the element reference of the attribute's HTML element. This is useful for working with specific elements, such as setting focus or using third-party libraries that need object references.

**Example:**

```javascript
<script>
let buttonRef;
</script>
```
```html
<body>
 <button data-ref="buttonRef"
  data-action="console.log(buttonRef)">
  Press to log reference
 </button>
</body>
```

In this example, the `data-ref` attribute is specified with the `buttonRef` variable. When the user clicks the button, it logs the reference to the HTML button in the console.


In this chapter, we've provided a comprehensive reference for Reken's attributes, explaining their functions and how to use them effectively in your web development projects. These attributes offer a wide range of functionality for creating dynamic and interactive web pages. Understanding when and how to use them is key to harnessing Reken's full potential.

## 4.22 data-import

**Syntax:**

**`data-import`="[name]:[module path] [name]:[module path] ..."**

The `data-import` attribute goes on the `html` element. It loads JavaScript modules before Reken starts and makes each module available to your page under the name you give it. Use it to work with ES modules and libraries from a CDN without writing a module script yourself.

**Example:**

```html
<html data-import="counter:./counter.mjs">
 <body>
  <h2 data-text="Count: ${counter.count}"></h2>
  <button data-action="counter.increment()">+</button>
 </body>
 <script src="../src/reken.js"></script>
</html>
```

```javascript
// counter.mjs
export let count = 0
export function increment() { count++ }
```

Reken loads `counter.mjs`, publishes it as `counter`, and starts. In the page, `counter.count` is the live value of the module's `count`, and the button calls the module's function. After every call to a function of the module, the page is updated. When the function is async, the page is also updated after the returned promise has finished.

Separate several modules with a space. A module from a CDN works the same way:

```html
<html data-import="snarkdown:https://cdn.jsdelivr.net/npm/snarkdown@2.0.0/dist/snarkdown.modern.js">
```

```html
<div data-html="${snarkdown.default('**bold**')}"></div>
```

Things to know:

* A relative path is resolved against the page.
* The default export of a module is `name.default`.
* A module is read-only for the page. Change its state by calling its functions. An assignment such as `counter.count = 5` does not change the module, and it throws a `TypeError` in strict code, which includes the code in your `data-action` and `data-on-*` attributes.
* Exported classes work with `new`, `instanceof` and static methods.
* Only the top-level exported functions update the page when they are called. A function nested in an exported object, a timer inside the module, or any other change the module makes on its own does not update the page by itself. Call a function of the module from the page, or put the update in an `await` handler.
* If the name is not a valid variable name, or the name is already in use as a global, Reken logs a warning with `console.warn` and skips that entry.
* If a module cannot be loaded, Reken logs the error with `console.error` and still starts. The name of that module is then not defined in the page.
* A plain `<script>` in the page runs while the page is parsed, before the modules are loaded, so it cannot use them. Use `data-var` to set up values that need a module, for example `data-var="let data = d3.ticks(-2, 2, 200)"`.


## 4.23 data-stream

**Syntax:**

**`data-stream`="[variable]:(path):[url]"**

**`data-stream-options`="[options variable]"**

The `data-stream` attribute connects a variable to a source that pushes messages to the page, such as a chat server or a live feed. Every message that arrives is put in the variable and the page is updated. You do not need `reken.force_calculate()`. Messages that arrive close together are shown with one update, see the notes at the end of this section.

The url decides what Reken opens:

* A url that starts with `ws:` or `wss:` opens a **WebSocket**. This connection works both ways.
* Any other url, `https://...` or a path like `/events`, opens a **Server-Sent Events** stream (`EventSource`). This connection only receives.
* `ws:/chat` is a WebSocket on the host of the page. Reken uses `wss:` when the page is loaded over `https:`.

**Example:**

```html
<ul data-for="message:messages" data-stream="messages=[]:wss://echo.websocket.org/" data-stream-options="chat">
 <li data-text="${message.item}"></li>
</ul>
<button data-action="chat.send('hello')">Say hello</button>
```

**How a message ends up in the variable**

* If the variable starts as an array, each message is appended to it. Otherwise the variable holds the latest message. Reken does not clear an array for you, so remove old entries yourself if the stream is long-lived. See `demo/stream-sse.html`.
* A message that is valid JSON is parsed, so `{"a":1}` becomes an object and `42` becomes a number. Any other message stays text.
* An optional path selects a part of each message: `data-stream="name:payload.user.name:wss://example.com/feed"`.
* Like `data-rest`, the variable can be created for you: `data-stream="price=0:https://example.com/prices"`.
* The options variable (`chat` in the example) does not have to be declared. Reken creates it as an empty object before the first render, so an expression like `chat.reken_stream_status` works from the start. A variable that the page declares itself, for example `let chat = {callback: collect}`, is left as it is.

**The url is a template and can change**

The url is a template string, so `wss://example.com/room/${room}` follows the `room` variable. When the url changes, Reken closes the old connection and opens a new one. An empty url closes the stream and keeps it closed: `data-stream="feed:${enabled ? '/feed' : ''}"`.

**Sending messages**

With a WebSocket, the options object gets a `send` function. Text and binary data are sent as they are, anything else is sent as JSON. Messages sent while the connection is still opening, or while it is being reopened, are kept and sent when it is open.

```html
<button data-action="true:chat.send({user: 'me', text: draft}); draft=''">Send</button>
```

Remember the `true:` in front of code that contains a colon, as the `{user: 'me'}` object does. Calling `send` on a Server-Sent Events stream logs a warning, those streams only receive. To send data to the server in that case, use `data-rest` with a POST.

**Connection state**

The element with `data-stream` gets one of these classes, and the options object gets the same value in `reken_stream_status`:

| Class | Meaning |
|---|---|
| `reken-stream-connecting` | Opening the connection, or trying again |
| `reken-stream-open` | Connected |
| `reken-stream-closed` | Closed, or waiting to reconnect |
| `reken-stream-error` | There was an error. `options.errorMessage` holds the text |

```html
<span data-text="${chat.reken_stream_status}"></span>
```

**Reconnecting**

A WebSocket that closes is opened again after 1 second, then after 2, 4 and so on up to 30 seconds. A Server-Sent Events stream is reopened by the browser itself. Set `reconnect: false` in the options to turn this off. A Server-Sent Events stream that the browser has given up on, for example after an HTTP error, is not retried.

**Options**

| Option | Purpose |
|---|---|
| `send(data)` | Added by Reken to a WebSocket. Sends a message. |
| `reconnect` | `false` stops reconnecting |
| `protocols` | WebSocket only. The sub-protocols to offer, for example `['v1.chat']` |
| `event` | Server-Sent Events only. The name of the event to listen to. Without it Reken listens to unnamed messages. |
| `withCredentials` | Server-Sent Events only. Sends cookies to another origin |
| `reviver(key, value)` | Converts properties of a JSON message, as with `data-rest` |
| `callback(options, message)` | Runs for every message, before it is put in the variable |

```javascript
<script>
 let messages = []
 let chat = { reconnect: false, protocols: ['v1.chat'] }
</script>
```

Things to know:

* A browser cannot set headers on a WebSocket or an `EventSource`. Put a token in the url, or in `protocols` for a WebSocket.
* Server-Sent Events use GET. A stream that needs a POST, such as many LLM streaming APIs, is not covered. Use an `await` handler with `fetch`, as in `integrations/llama-client.html`.
* Reken does not close a stream when its element is removed from the page, for example when a `data-for` list gets shorter. Close it by making the url empty.
* Every message is put in the variable at once, but the page is redrawn at most once per frame, when the browser is about to paint (about 60 times a second). A burst of 200 messages that arrives in one go causes a few redraws, not 200. A message can therefore show up to one frame (about 16 milliseconds) after it arrives, and in a tab that is hidden up to 100 milliseconds. The `callback` option still sees every message, so use it when you need to react to each one, or to thin out the data. Event handlers and changes of the connection status are shown immediately.

See `demo/stream-websocket.html` and `demo/stream-sse.html` for working pages.



# Chapter 5: Advanced Features

In this chapter, we'll explore some of the more advanced features of Reken that enable you to create complex and interactive web applications. These features enhance your ability to build dynamic and engaging user interfaces.

## 5.1 Data Binding

Reken supports data binding, allowing you to update components based on changes in variables or user interactions.

**Data Binding:**
```html
<input data-value="userInput"/>
<output data-text="${userInput}"></output>
```

In this example, any changes made in the input field are automatically reflected in the `<output>`.

## 5.2 Component Creation and Usage

Components are a powerful way to modularize and reuse parts of your web application's user interface. With Reken, you can create custom components and easily include them in your pages. This promotes code reusability and maintainability.

**Creating a Component:**

1. Define a component within a `<template>` element using the `data-component` attribute, specifying component's name.

```html
<template data-component="my-component">
 <!-- Your component's HTML structure -->
 <button data-action="console.log('Button clicked!')">Click me</button>
</template>
```

2. In your document, reference the component using the `data-component` attribute on an HTML element.

```html
<div data-component="my-component"></div>
```
Alternatively, you can reference the component using the shorthand by referencing the component by its tag.

```html
<my-component></my-component>
```

The content of the component's template will replace the element's content with the `data-component` attribute.


## 5.3 Using Components and Slots

Components in Reken can be customized with slots. Slots are placeholders in component templates where you can insert content from the component reference. This allows you to create more flexible and configurable components.

**Creating a Component with Slots:**

1. Define a component with a slot within its template.

```html
<template data-component="my-button">
 <button><slot>A Button</slot></button>
</template>
```

2. Use the component; the content provided within the reference will replace the `<slot>` element.

```html
<my-button>Click me</my-button>
```

In this example, "Click me" will replace the `<slot>`, making the component customizable.

```html
<my-button></my-button>
```

When no content is provided, the `<slot>` content is used. This provides a fallback in case no content is provided.

## 5.4 Component State

Reken supports component state management, allowing you to store changes in local variables.

**Component State:**
```html
<template data-component="counter">
 <script>
  let count = 0;
 </script>
 <div>
  <button data-action="count++">
   Increment
  </button>
  <p data-text="Count: ${count}"></p>
 </div>
</template>
```

In this example, the `counter` component maintains its state with a `count` variable, updated when the "Increment" button is clicked.

## 5.5 Passing Data in Components

Components can be configured by passing in arguments with the `data-arg-*` attribute; in this way, components can be customized without having to create a new component.

```html
<body>
 <color-button color="red">RED</color-button>
 <color-button color="gold">GOLD</color-button>
 <color-button></color-button>
</body>
<template data-component="color-button"
 data-arg-color="skyblue">
 <button data-style="background:${color}">
  <slot>Default</slot>
 </button>
</template>
```

This example defines a `color-button` button component that can be configured to set the background color with the `color` attribute. It has a default background of skyblue. In this example, three buttons are created. One with a red background and one gold with the `color` attribute specified. The last uses the default background color skyblue as it has no color attribute set.

## 5.6 Getting data out of components

Components can pass data outside of the component with the data-bind-* attribute. When a JavaScript variable is bound via a data-bind attribute, the component can change the variable's value.

```html
<html>
<script>
 let currentNote = ''
</script>
<body>
 <notes note="currentNote"></notes>
 <output data-text="Current note: ${currentNote}"></output>
</body>
<template data-component="notes" data-bind-note="">
<script>
 let notes = "CDEFGABC"
</script>
 <nav data-for="n:notes">
  <button data-text="${n.item}" data-action="note=n.item">
  </button>
 </nav>
</template>
<script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```

In this example, we create a musical notes component. It displays a button for each note. When a note's button is pressed, the note is displayed via the bound and updated `currentNote` variable.

## 5.7 Component Events

Reken allows your components to create custom events. You can fire an event by calling function `dispatch`, with the mandatory event type argument and an optional details argument. When the event is initiated, the listeners will receive an event (`e`) with a `detail` property that contains the contents of the second argument.

```html
<!DOCTYPE html>
<html>
<body>
 <keypad data-on-pin="alert(e.detail)"></keypad>
</body>
<template data-component="keypad" data-bind-note="">
 <nav style="display:grid;
  grid-template-columns: 3rem 3rem 3rem;
  grid-template-rows: 3rem 3rem 3rem;" 
  data-for="n:9">
  <button data-text="${n.index+1}"
   data-action="dispatch('pin', n.index+1)">
  </button>
 </nav>
</template>
```

In this example, a keypad component is defined. When a button is pressed, an event with a payload containing the keypad number is dispatched. The keypad has an event listener that shows an alert with the contents of the `detail` property, the key pressed.

## 5.8 Component Styling

Reken supports component styling, allowing you to style a component without affecting the styles of elements not part of the component.

```html
<head>
  <style>
    div {
      background: red;
      color:white;
    }
    div > span {
      background-color: purple;
    }

  </style>
</head>
<body>
  <div>
    This background is red.
    <my-style>This is green</my-style>
    <span>This should be purple</span>
  </div>
</body>
<template data-component="my-style">
  <style>
    :host {
      background: green;
    }
    :host > span {
      background: blue;
    }
  </style>
  <div>
    <span>Here follows the slot text:</span>
    <slot></slot>
  </div>
</template>
```

In this example, the `my-style` component defines two styles with the `:host` style selector. The first style rule declares that the whole component has a green background. The second style rule specifies that all spans in the my-style component have a blue background. Notice that these style rules override page-level style rules without affecting the elements not part of the component.

## 5.9 Component Modules

Reken supports component modules. It can include external component definitions and HTML fragments from other HTML files. Includes can be nested as well. However it is not recommended to have too many separate/nested modules.

**Component includes:**
```html
 <ok-button></ok-button>
</body>
<div data-include="lib/components.html"></div>
```

```html
</body> <!-- components.html -->
<div data-include="buttons.html"></div>
<!-- ... include other sub libraries. -->
```

```html
<!-- buttons.html -->
<template data-component="primary-button">
 <button style="background:skyblue"><slot>Default</slot></button>
</template>
<template data-component="ok-button">
<span>
 <primary-button>Ok</primary-button>
</span>
</template>
<template data-component="cancel-button">
<span>
 <primary-button>Cancel</primary-button>
</span>
</template>
```

In this example, the main HTML page loads the `components.html` file with the `data-include` attribute. The `components.html`, in addition, loads other sub-component files, such as `buttons.html`, with the `data-include` attribute.

## 5.10 Routing with Reken

Routing is essential for building single-page applications (SPAs) with multiple views or pages in a single HTML document. Reken provides a flexible way to implement routing based on URL hashes.

**Basic Routing:**

1. Define a route by specifying a URL hash in the `data-route` attribute.

```html
<div data-route="/home">This is the Home page</div>
<div data-route="/about">This is the About page</div>
```

2. Create links to navigate through your application.

```html
<a href="#/home">Home</a>
<a href="#/about">About</a>
```

3. When the URL hash matches a defined route, the associated content will be displayed, and other content will be hidden.

Reken can also be configured to create parameterized routes. This is useful for data-driven pages such as the details page based on a ID. A parameterized route can be defined be preceding the route name with a `#`. Reken will then try to map the route name to a variable with the same name.

**Parameterized Routing:**

1. Define a route by specifying a URL hash preceded by a `#` in the `data-route` attribute.

```html
<div data-route="/products/#productId">This is the product detail page</div>
```

2. Create an array with our product catalog and create the links to navigate to them.

```javascript
const products = [
  {'id': 'p12345', 'name': 'Product 12345'},
  {'id': 'p67890', 'name': 'Product 67890'},
];
let productId;
```

```html
<ul data-for="product:products"> <!-- Dynamic routing-->
  <li>
    <a href="#/products/${product.item.id}"
      data-text="${product.item.name}"></a>
  </li>
</ul>
```

3. When the URL hash matches a defined route, the associated content will be displayed and the variable productId is populated with the selected product id.

These advanced features expand the capabilities of Reken, allowing you to create complex and interactive web applications. Whether you need to build reusable components, implement routing, handle events, or manage component state, Reken provides the tools to do so effectively.



# Chapter 6: JavaScript API

In this chapter, we'll explore the JavaScript API provided by Reken. The API allows you to interact with Reken programmatically, providing more control over the dynamic aspects of your web application.

## 6.1 Reken Object Overview

The `reken` object is the main entry point to Reken's JavaScript API. It provides methods and properties that enable you to manage Reken's behavior and perform various actions within your application. Here's an overview of the `reken` object:

* `reken.version`: A property that holds the version number of the Reken library.

* `reken.force_calculate()`: A function that forces Reken to recalculate and update the user interface. This can be useful when you need to trigger an update manually.

* `reken.forceCalculate()`: (Deprecated) This is an older method for forcing Reken to recalculate and update the user interface. It is recommended to use `reken.force_calculate()` instead.

* `reken.hold(promise)`, `reken.start()` and `reken.ready`: control when Reken starts, see section 6.7.

* `rekenready` and `rekeninitialized` events. The events are fired on the HTML page's body event when Reken finishes initializing and/or updates the UI during startup.

## 6.2 reken.version

The `reken.version` property allows you to check the version of the Reken library currently in use. This can be helpful when you want to ensure that your application is using the correct version or when dealing with compatibility issues.

**Example: Checking the Reken Version**

```html
<output data-text="${reken.version}"></output>
```

In this example we display Reken's version number in an `output` element.

## 6.3 reken.force_calculate()

The `reken.force_calculate()` function is a powerful method for manually triggering Reken's recalculation and UI update process. While Reken automatically updates the UI in response to events when using `data-value`, `data-action`, `data-on-*`, and `data-rest`, there may be cases where you need to initiate an update explicitly, such as after asynchronous events.

**Example: Forcing Reken to Update the UI**

```html
<div data-style="transform: translateX(${count}px);
 width:100px;height:100px;background:skyblue;">
```

```html
<script>
let count = 0;

function animate(timeStamp) {
 count++;
 reken.force_calculate();

 if (count < 200) {
  window.requestAnimationFrame(animate);
 }
}

window.requestAnimationFrame(animate);
</script>
```

In this example we make use of the `requestAnimationFrame` to move a div element across the screen by updating the `count` variable. By calling the `reken.force_calculate` it executes the value of the `data-style` attribute.

You do not need `reken.force_calculate()` for work that Reken can follow. Event handlers update the page when they finish, and a handler with `await` updates the page while it is waiting (see section 4.9). Calls to functions of a module loaded with `data-import` update the page as well (see section 4.22). The function is meant for changes that Reken cannot see, such as the animation frame above.

## 6.4 reken.forceCalculate() (Deprecated)

The `reken.forceCalculate()` method was used in older versions of Reken to achieve the same functionality as `reken.force_calculate()`. However, it has been deprecated in favor of the latter. It is recommended to use `reken.force_calculate()` for initiating Reken updates.

## 6.5 rekenready event
The `rekenready` event is fired on the `body` element when Reken is completed and initialized, and the UI is updated at startup.

**Example: `rekenready` **

```html
<body style="opacity:0;transition: opacity 1s ease-out"
    data-on-rekenready="e.target.style.opacity=1">
```

In this example, we hide the page contents on startup by setting the opacity to 0. With the data-on-rekenready attribute, we register a listener to show the page contents. When Reken is initialized and the UI is updated, the event fires and the page becomes visible with a 1-second transition. This is useful to avoid seeing the page re-render when the page initializes.

## 6.6 rekeninitialized event

The `rekeninitialized` event is similar to the `rekenready` event. It is fired when reken is initialized but the UI is not updated yet.

```html
<body data-on-rekeninitialized="myValue=200">
 <output data-text="${myValue}"></output>
</body>
<script>
 let myValue = 100
</script>
```

In this example we initialize a variable `myValue` with 100. But just before Reken updates the UI the first time, we update the myValue in the rekenInitialized event.  

### The rekenerror event and the reken-failed class

When Reken cannot start, for example because an attribute contains code that does not compile, the page keeps showing its static HTML and nothing is live. To make that visible Reken logs the error, adds the class `reken-failed` to the `html` element and fires a `rekenerror` event on `document.body` with the error in `event.detail`.

```html
<style>
 html.reken-failed body::before { content: 'This page failed to start, see the console'; display: block; background: crimson; color: white; padding: 0.5em }
</style>
<body data-on-rekenerror="console.warn('Reken failed:', e.detail)">
```

## 6.7 Controlling when Reken starts

Reken normally starts as soon as the page has been parsed. When a page needs something to be ready first, such as a module with top-level `await`, Reken can wait for it.

### 6.7.1 reken.hold(promise)

`reken.hold(promise)` makes Reken wait until the promise has settled before it starts. You can hold more than one promise; Reken starts when all of them have settled.

The natural place is a module script that imports Reken and prepares something first:

```html
<span data-text="${settings.title}"></span>

<script type="module">
 import reken from './src/reken.mjs'

 reken.hold(load())

 async function load() {
  const response = await fetch('settings.json')
  globalThis.settings = await response.json()
 }
</script>
```

The page is first drawn after `settings` has been loaded, so the binding never sees an empty value.

If you use the classic script tag, Reken does not know that a module script is going to call `reken.hold`. Mark the page with `data-reken-hold` on the `html` element. A module script placed after the Reken script can then call `reken.hold` too:

```html
<html data-reken-hold>
 <body>
  <span data-text="${settings.title}"></span>
 </body>
 <script src="./src/reken.js"></script>
 <script type="module">
  reken.hold(load())
  async function load() {
   const response = await fetch('settings.json')
   globalThis.settings = await response.json()
  }
 </script>
</html>
```

If a module script is already in the document before the Reken script is loaded (for example in the `head`), Reken sees it and waits for the page to finish loading, so a `reken.hold` call in that module is in time as well. A module script that comes after the Reken script, without `data-reken-hold`, cannot be seen. Use the marker, or `data-import` (section 4.22), for that case.

If a held promise is rejected, Reken logs the error with `console.error` and starts anyway, so a failing module does not leave a blank page. Calling `reken.hold` after Reken has started logs a warning and has no effect.

### 6.7.2 reken.start()

Calling `reken.hold()` without a promise holds Reken until you call `reken.start()`:

```html
<script type="module">
 import reken from './src/reken.mjs'

 reken.hold()
 setTimeout(() => reken.start(), 500)
</script>
```

`reken.start()` releases the hold made without arguments. Holds made with a promise are still waited for.

### 6.7.3 reken.ready

`reken.ready` is a promise that resolves when Reken has started and has made the first update of the page. It resolves at the same moment the `rekenready` event is fired.

```html
<script type="module">
 import reken from './src/reken.mjs'
 await reken.ready
 console.log('Reken is running')
</script>
```

By understanding and using the `reken` object and the startup events `rekenready` and `rekeninitialized`, you gain more control over the behavior of Reken in your web application. The ability to manually trigger updates can be valuable when you need precise control over when and how your UI responds to changes and events.



# Chapter 7: Examples and Use Cases

In this chapter, we'll explore various examples and use cases of Reken by implementing a sample employee directory application. These examples will help you understand how Reken can be applied to different scenarios and highlight its versatility in building dynamic web applications.

![The picture shows the finished employee directory application. In the header the logo and name of the company are on the left, an employee filter is in the middle and a toggle to show the profile photos is on the right. In the main area of the picture we see a list of employee cards and in the footer, at the bottom we see the application message](img/employee-directory.jpg).

## 7.1 Building Dynamic Web Pages

Reken excels at creating dynamic web pages with minimal effort. Adding Reken attributes to your HTML elements, lets you easily make your web pages interactive and responsive. Here are some common examples of building dynamic web pages with Reken. The data we will use is an employee object.

```javascript
const employee = {
 "name": "Mary Taylor",
 "email": "mary.taylor@example.com",
 "phone_number": "555-0200",
 "department": "Customer Service",
 "location": "Dallas, TX",
 "gender": "Female",
 "employee_number": "10009",
 "photo": "photos/10009.jpg"
}
```

- **Dynamic Text and Content**: Use `data-text` and `data-html` attributes to update the element's text or HTML content real-time.

We start by creating a simple card displaying the name, department, and location of an employee.

```html
<article>
 <h1 data-text="${employee.name}"></h1>
 <h3>
  <ul data-text="${employee.department}"></ul>
 </h3>
 <h3 data-html="<i>${employee.location}</i>"></h3>
</article>
```

In this example, we use the attribute `data-text` to display the name and department details of the employee. We use the `data-html` attribute to display the employee's location embedded in an `<i>` tag.

- **Dynamic Attributes**: Use `data-attr-*` to update the attribute of an HTML Element. We'll add a photo, phone number and email address of the employee to the card.

```html
<article>
 <img width="240" data-attr-src="${employee.photo}"
  data-attr-alt="Picture of employee ${employee.name}"/>
...
 [<a data-attr-href="tel:${employee.phone_number}"
   data-text="${employee.phone_number}">
 </a>]
 [<a data-attr-href="mailto:${employee.email}"
  data-text="${employee.email}">]
 </a>
</article>
```

In this example, we add an image to display the profile picture and set its `src` property with the `data-attr-src` attribute. We also add the phone and email fields with the `data-attr-href` attribute and use the `data-text` attribute to display it.

- **Conditional Rendering**: Employ the `data-if` attribute to show or hide elements conditionally. For example, you can display different content based on user preferences.

```html
<img data-if="showPhoto" ...."/>
```

In this example, we add a `data-if` attribute to the image to conditionally display the profile picture of the employee. If the `showPhoto` is `true` the photo is visible, if it is set to `false`, the photo is hidden.

- **Styling and Animation**: The `data-style` and `data-class` attribute enables dynamic CSS styling. You can create styles based on state and/or changes triggered by user actions.


```html
<head>
 <style>
  .hq::after {
   content: ' !!!';
   font-size: small;
  }
 </style>
</head>

<hr data-if="!showPicture"
 data-style="background:${employee.gender=='Female'
  ? 'pink':employee.gender=='Male'
  ?'lightblue':'lightgreen'};
  height:0.25rem;border:0;"/>

<h3 data-html="<i>${employee.location}</i>"
 data-class="hq:employee.location=='Boston, MA'">
</h3>
```

In this example, we use the `data-style` attribute to add a colored separator to the card. The color is based on the gender. It is only displayed if the showPicture is false.

We also dynamically add a class `hq` if the location is Boston, MA to the location field. The class adds a smiley after the location.

- **Data Tables and Lists**: Utilize the `data-for` attribute to generate dynamic tables, lists, or other repeating elements. This helps display data retrieved from APIs or databases.

```javascript
const employees =
[
 {
  "name": "John Smith",
  "email": "john.smith@example.com",
  "phone_number": "555-0100",
  "department": "Marketing",
  "location": "New York, NY",
  "gender": "Male",
  "employee_number": "10001",
  "photo": "photos/10001.jpg"
 },
...
]
```

```html
<main data-for="employee:employees"
 <article style="display:flex; ...">
  <img
   data-if="showPicture"
   data-attr-src="${employee.item.photo}"
   data-attr-alt="Picture of employee ${employee.item.name}"
   data-attr-title="${employee.item.name}"
   width="100%"
  />
....
 </article>
</main>
```

In this example we take the `article` element from the previous example and wrap it with a `main` element with a `data-for` attribute that loops over the employees array and displays an `article` element for each employee.

>**Note** we refer to the employee record with the `employee.item` reference.

## 7.2 Interactive User Interfaces

Reken simplifies the process of building interactive user interfaces. You can enhance user experience and gather user input with ease. Here's how Reken can be used for this purpose:

- **Two-Way Data Binding**: The `data-value` attribute allows you to bind HTML input elements (e.g., text fields, checkboxes) to JavaScript variables. When users input data, it updates the associated variables, and vice versa.

```html
<header style="background:orange;color:white;
 position:sticky;top:0;left:0;padding:1em;font-size:large;
 margin-bottom:1em;opacity:0.95;">
 <nav style="display:flex;justify-content:space-between;
  align-items:baseline;">  
  <span>
   <span style="font-size:1.2em;background:white;
    padding:0.5rem;border-radius:50%;">
    ✽
   </span>
   Company Inc.
  </span>
  <label>Photos:
   <input type="checkbox" data-value="showPicture"/>
  </label>
 </nav>
</header>
```

In this example, we add a header to the page. The header contains a `nav` element with a company logo and name on the left and a checkbox to toggle the value of `showPicture` variable; this affects the display of the `img` and `hr` elements in the `article` element.


```javascript
let showPicture = true;
let filterString = "";
```

```html
<header>
 <nav>
  <span>...</span>
  <input data-on-input="filterString=e.target.value" type="search" placeholder="People filter"/>
  <input type="checkbox" .../>
 </nav>
</header>
<main data-for="employee:employees.filter((emp)=>emp.name.toLowerCase().indexOf(filterString.toLowerCase())>=0)"
....
```

In this example, we add a people filter control in the `nav` element. It updates the `filterString` variable. The content is used to filter the list of employees.

- **Forms**: With the `data-value` attribute, Reken makes creating input forms easy.

```html
<main style="display:flex;flex-direction:column;align-items:center;
 flex-wrap:wrap;gap:0.5rem"
 data-if="employees">
 <h1 data-text="Update employee ${employees[0].employee_number}"></h1>
 <form style="margin:1em;padding:2em;background:orange;display:grid;gap:1rem;grid-template-columns: 1fr 3fr;border-radius:0.5rem;box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;">
  <label for="name">Name:</label><input id="name" data-value="employees[0].name"/>
  <label for="dept">Department:</label><input id="dept" data-value="employees[0].department"/>
  <label for="loc">Location:</label><input id="loc" data-value="employees[0].location"/>
  <label for="phone">Phone:</label><input id="phone" data-value="employees[0].phone_number"/>
  <label for="email">Email:</label><input id="email" data-value="employees[0].email" type="email"/>
 </form>
</main>
```

In this example, we build a form that updates the first employee of our array of employees. It creates a `main` Element to host the form.  The `main` element contains a `h` element with the employee id and a `form` element. The `form` contains a several `label` / `input` combinations bound to the fields in the employee record with the `data-value` attribute.

When the user modifies one of the fields, notice that the data in the card of the first employee immediately updates.

## 7.3 Using REST APIs with Reken

Reken makes it straightforward to work with REST APIs, enabling your web application to communicate with external data sources. Here's how you can integrate REST APIs with Reken:

- **Data Fetching**: The `data-rest` attribute allows you to fetch data from a REST API and bind it to JavaScript variables. This data can be automatically updated when the API endpoint changes.

```html
<body data-rest="employees:employees.json" ....
```

```javascript
<script>
let employees;
...
```

In this example, we added a `data-rest` attribute with an attribute value that loads the `employee.json` file into the variable `employees`.

Since the `employees` variable is initialized with the `data-rest` attribute, we can remove the employee's array in the source code.

>**NOTE**: Since the `employee` variable is undefined until the JSON file gets loaded we need to hide all the content that relies on it with a `data-if` attribute.

```html
<main data-if="employees"  ....
```

- **Response Handling**: Reken provides classes like `reken-rest-busy`, `reken-rest-done`, and `reken-rest-error` that allow you to style elements based on the status of REST API requests. This is valuable for providing feedback to users during data retrieval.

```css
<style>
 body.reken-rest-busy {
  background: silver;
 }
 body.reken-rest-done {
  background: lightcyan;
 }
 body.reken-rest-error {
  background: lightpink;
 }
 body.reken-rest-error::after {
  content: 'Error loading employees!';
  font-size: 300%;
 }
....
</style>
```
This example uses the `data-rest` managed classes that are added during the various phases of the REST call. When the file is being loaded, the `body` element's background gets the `silver` color as the class `reken-rest-busy` is present. When an error occurs during the REST call, the  `body` element's background turns red, and an error message is displayed. The background turns blue when the REST call is completed successfully.

## 7.4 Setup Routing

Reken provides a routing mechanism that makes it easy to make Single Page Applications (SPA). It also supports dynamic routing, where a page can be initialized with one or more parameters.

First, we define the pages in the application.

```html
<main data-route="employee/#employeeIndex" ...>
....
</main>
<main data-route="" ...>
....
</main>

```
In this example, the two `main` pages are updated with the `data-route` attribute.

The employee entry form has a route that starts with `employee` followed by the `employeeIndex` parameter. To indicate that `employeeIndex` is a parameter, it is preceded by a hashmark ('#').

The page showing all the employees has a route with an empty string, making it the default page.

```html
<article>
...
 <div>
...
  <a
   data-attr-href="#/employee/${employee.index}"
   title="Edit employee"
   style="font-size:1.5rem;position:absolute;right:0;top:0;
    text-decoration:none;transform:rotate(90deg)">
  ✏️
  </a>
 </div>
</article>
```
In this example, we create a link in each employee article that points to the employee edit page with the employee's index. When the user clicks on the link, the employee edit page shows the employee's data.

```html
<h1 data-text="Update employee ${employees[employeeIndex].employee_number}"></h1>
<form style="margin:1em;padding:2em;background:orange;
 display:grid;gap:1rem;grid-template-columns: 1fr 3fr;
 border-radius:0.5rem;
 box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;">
 <label for="name">Name:</label>
 <input id="name" data-value="employees[employeeIndex].name"/>
 <label for="dept">Department:</label>
 <input id="dept" data-value="employees[employeeIndex].department"/>
 <label for="loc">Location:</label>
 <input id="loc" data-value="employees[employeeIndex].location"/>
 <label for="phone">Phone:</label>
 <input id="phone" data-value="employees[employeeIndex].phone_number"/>
 <label for="email">Email:</label>
 <input id="email" data-value="employees[employeeIndex].email" type="email"/>
</form>
<button type="button" data-action="history.back();">Back</button>
```
In this example, the input controls are updated to point to the employee based on the `employeeIndex` instead of `0`. At the bottom, a `button` to return to the employee list page is added.

## 7.5 Creating Reusable Components

Reken supports the creation of reusable components that can be inserted into your HTML documents. Components are a great way to maintain consistency and reusability in your web applications. Here's how to create and use components in Reken:

- **Component Definition**: Define a component using the `data-component` attribute within a `<template>`. You can encapsulate HTML, CSS, and even JavaScript specific to the component.

In this section, we create a card component that display the employee's info.
```html
<template data-component="card" data-arg-person data-arg-photo="true" data-arg-edit_link="">
 <style>
  :host>div .hq::after {
   content: '☺';
   font-size: small;
  }
 </style>

 <article
  style="min-width:320px;border:2px solid orange;border-radius:0.5rem;
   box-shadow: rgba(149, 157, 165, 0.2) 0px 8px 24px;overflow:hidden;background:white;">
  <img data-if="photo" data-attr-src="${person.photo}"
   data-attr-alt="Picture of employee ${person.name}" data-attr-title="${person.name}"
   style="width:320px;height:320px;" />
  <div style="margin:0.25rem;margin-bottom:1rem;position:relative;">
   <h1 data-text="${person.name}"></h1>
   <hr data-if="!photo"
    data-style="background:${person.gender=='Female'?'pink':person.gender=='Male'?'lightblue':'lightgreen'};height:0.25rem;border:0" />
   <h2><small><u data-text="${person.department}"></u></small></h2>
   <h3 data-html="<i>${person.location}</i>"
    data-class="hq:person.location=='Boston, MA'"></h3>
   <div>Phone: <a data-attr-href="tel:${person.phone_number}"
    data-text="${person.phone_number}"></a></div>
   <div>Email: <a data-attr-href="mailto:${person.email}"
    data-text="${person.email}"></a></div>
   <a
    data-if="edit_link"
    data-attr-href="${edit_link}"
    title="Edit employee"
    style="font-size:1.5rem;position:absolute;right:0;top:0;
        text-decoration:none;transform:rotate(90deg)">
    ✏️
   </a>
  </div>
 </article>
</template>
```
In this example, we move the whole `article` in a `card` component. The `card` component takes three arguments. A reference to a `person` object, an optional boolean `photo` to show/hide the profile picture, and an optional `edit_link` argument to indicate what URL to go to when the edit button is pressed. If the latter is not specified, the edit `pencil` button is hidden. Note we also moved the `hq` class definition into the component.

- **Component Usage**: Use a component by adding a regular HTML element with the `data-component` attribute. This will replace the component reference with the content of the component definition. Components can also accept arguments and bindable variables.

```html
<card
 person="employee.item"
 photo="showPicture"
 edit_link="#/employee/${employee.index}">
</card>
```

In this HTML fragment, we use our `card` component and specify the `person`, `photo`, and `edit_link` arguments.

- **Slots**: Components support slots, allowing you to transfer custom content into the component. This provides flexibility in reusing components with different content.

To make the card more flexible, we wrap the phone number and email address in a `slot` element.
```html
<template data-component="card">
 <article>
 ....
 <slot>
  <div>Phone: <a data-attr-href="tel:${person.phone_number}"
   data-text="${person.phone_number}"></a></div>
  <div>Email:
   <a data-attr-href="mailto:${person.email}" data-text="${person.email}"></a>
  </div>
 </slot>
....
</article>
</template>
```
In this fragment, we wrap the phone and email in a `slot` element, which continues to make them default content. Now, the card can be used in another application with different info.
```html
<card person="employee.item" ...>
 <div>Employee number:
  <strong data-text="${employee.item.employee_number}">
  </strong>
 <div>
</card>
```
In this fragment, we show how we replace the default slot of the `card` component with the Employee number.

## 7.6 Use timers
Reken's timer feature adds dynamic functionality to your application. This makes the application more engaging.

In the final addition to the application we are adding messages that confirm the actions of the user. 

```html
<footer
 data-style="height:${message==''?'0':'2em'};position:fixed;
  bottom:0;left:0;right:0;display:grid;place-content:center;
  background:orange;color:white;transition:height 0.3s;">
 <span data-timer="2000:message!='':message=''" data-text="${message}"></span>
</footer>
```

In this fragment we add a `footer` at the bottom that displays a height of `2em` when the content of the `message` variable is not empty. The `span` element has a `data-timer` attribute that starts when the message variable is not ''. After 2000ms (2 seconds) it clears the message variable, hiding the `footer` element. 

```javascript
let message = ''
```
This javascript fragment initializes a `message` variable.

```html
...
<input data-on-input="filterString=e.target.value;message=`Filtering employees by [${filterString}]`" ...

<input data-on-change="message=`${(showPicture?'Showing':'Hiding')} profile photos`" ...

<button type="button"
 data-action="history.back();message=`Finished editing employee ${employees[employeeIndex].name}`">
 Back
</button>

<a data-action="message=`Editing employee ${person.name}`"
 .../>
 Back
</a>
```

These fragments edit/add event handlers to set the status message. Once the status message is set the `footer` element is animated in view for 2 seconds.


This chapter shows how to use the Reken attributes to build an informative, interactive, engaging web application. It shows how to display text from javascript data dynamically, make an interactive UI, simply load data from a rest service, create an SPA with different pages, and use timers to update the UI.



# Chapter 8: Best Practices

This chapter will discuss some best practices for working with Reken. Following these guidelines will help you build efficient and maintainable web applications while leveraging Reken's capabilities.

## 8.1 Structuring Your Reken-Based Projects

When working on a project that uses Reken, it's essential to have a well-structured project setup. This ensures that your code is organized and easy to manage. Here are some best practices for structuring your Reken-based projects:

- **Separation of Concerns**: Divide your project into logical sections, such as HTML templates, styles, and JavaScript.

For simple Reken projects that involve HTML First __Single__ Page Applications (SPA), the most efficient way is to store all the styling, and javascript in one HTML file. Besides optional third-party.js files, the only external dependency would be the Reken library. The HTML file is organized as follows.

```html
<!DOCTYPE html>
<html lang="en">

 <head>
  <title>Page Title</title>
  <style>
   /* Style definitions */
  </style>
 </head>

 <body>
  <!-- html -->
 </body>

 <template data-component='a-component'>
  <!-- Optional component definitions -->
 </template>
...

 <script>
 // Optional js variable declrations, functions and eventhandlers
 </script>

 <script src="js/thirdpartylibs.js"></script>
 <script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>

</html>
```

When you have a more complex website with multiple HTML pages that share resources such as styling, js files, and components, an HTML file layout would look as follows.

```html
<!DOCTYPE html>
<html lang="en">

 <head>
  <title>Page Title</title>
  <link rel="stylesheet" href="css/stylesheet.css">
 </head>

 <body>
  <!-- html -->
 </body>

 <div data-include="comps/components.html"></div>
 <script src="js/app.js"></script>

 <script src="js/thirdpartylibs.js"></script>
 <script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>

</html>
```
In this example, we reference an external stylesheet `stylesheet.css` in the `css` folder for the style definitions shared between the HTML pages.

It also includes the `components.html` file in the `comps` subfolder, which contains the definition of components shared across the project.

The `app.js` with the application code, and `thirdpartylibs.js`, with the third party code, are loaded from the `js` subfolder.

Finally, we load the `reken` library from the CDN, or  can be hosted in the `js` folder.

* **Modular Components**: Create reusable components for your UI elements. Use the `data-component` attribute to define and use components within your project. Component reuse can help your project in multiple ways.

Creating a Reken-based `data-component` component for repeating content, such as a `button`, can ensure consistency within the page. 

The same applies to reusing components across different HTML files in the project by loading them with `data-include`.

The third and best advantage of component reuse is the creation of a component library that can be used by different projects and can even be shared with others.


* **File Organization**: Maintain a consistent file organization. Place components in their folders, group styles together, and structure your project to make it easy to locate specific files. As discussed earlier, when creating a more complex project with multiple HTML pages, it is a good idea to share resources by storing them in files external from the HTML file.

```text
- index.html
- other-html-files.html
- js
  - app.js
  - thirdpartylibs.js
  - reken.js
- css
  - stylesheet.css
- comps
  - components.html
-img
  - image1.jpg
  - image2.png
  - ...
```

* **Version Control**: Use version control systems like Git to keep track of changes in your project. This helps collaborate and allows you to roll back to previous versions if needed.

## 8.2 Optimizing for Performance

Performance is a critical aspect of web development. While Reken simplifies dynamic web page creation, ensuring that your application runs efficiently is essential. Here are some performance optimization tips:

## 8.2.1 Minimize DOM Updates

Reken updates the DOM efficiently, but excessive updates can impact performance. Avoid unnecessary changes to the DOM, and update only when needed. 

Underneath the cover, Reken optimizes updates by first checking whether the DOM actually needs to be updated, and will only do so when the DOM really changes. Instead of hiding UI using styles or classes, use `data-if` or `data-route` to hide UI elements. Besides hiding the UI, it also stops executing the model to update the UI in these hidden (and thus deactivated) HTML branches.

```html
  <main data-route="page1">
    ...
  </main>
  <main data-route="page2">
    ...
  </main>
  <main data-route="page3">
    ...
  </main>
  <main data-route="page4">
    ...
  </main>
```
In this SPA example, only the active's route HTML element of the active route is displayed and executed. With these four pages only 1 page is visible, and its UI gets updated by the model.

## 8.2.2 Caching

Cache data retrieved from REST APIs to reduce redundant network requests. This can significantly improve load times. Using the HTTP 304 response codes and cache-control headers can limit unnecessary network calls.

## 8.2.3 Lazy Loading

Implement lazy loading for resources like images or components not immediately needed on the page. This reduces initial page load times. With the use of `data-if` and `data-route`, the sections of HTML that are not visible do not need to load images, unfortunately, the browser will still load these images, unless you add a property `loading="lazy"` to each `img` element and hide the `body` element on startup and only after Reken is initialized, show it.

```html
<!DOCTYPE html>
<html>
<script>
 let show = false;
</script>
<body style="display:none" data-on-rekenready="e.target.style.display='initial'">

 <button data-action="show=true">Show image</button>
 <main data-if="show">
  <img loading="lazy" src="photos/10010.jpg"/>
 </main>

</body>
<script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```

In this example, we set the attribute `loading="lazy"` on the `img` element. The `img` is part of an HTML branch of the `main` element with a `data-if` attribute.

Upon initialization we also need to hide the `body` element for Reken to get a chance to hide the `main` element. Once that is done, after the event `rekenready` is fired, we can reset the `body` to its initial value, which will make it visible. 

The image will only load when the user clicks the "Show" `button`.

A similar  approach can be prevent rest calls from executing, by hiding them with a data-if or a data-route tag.
```html
<!DOCTYPE html>
<html>
<script>
 let load = false;
 let list
</script>
<body style="display:none" data-on-rekenready="e.target.style.display='initial'">

 <button data-action="load=true">Load json</button>
 <main data-if="load">
  <ol data-rest="list:json/employees.json" data-if="list" data-for="employee:list">
   <li data-text="${employee.item.name}"></li>
  </ol>
 </main>

</body>
<script src="https://cdn.jsdelivr.net/gh/hbroek/reken@latest/dist/reken.min.js"></script>
</html>
```
In this example we activate the `main` element only when the `load` variable is true. As a result the result call will not execute until that happens. There is a `data-if` to ensure that the `data-for` is not executed until the employees are loaded in the `list` variable. Once that happens, the list of Employees is rendered.

## 8.2.4 Minify and Bundle

Minify your HTML, JavaScript, and CSS files to reduce file sizes. There are two ways to make your HTML and CSS files smaller: minify and compression. In addition, your Javascript files have another option to make them smaller, which is uglify, where variable and function names are renamed to shorter symbols, which has that added benefit of obfuscation.

Use bundling tools to combine multiple files into one, reducing the number of requests. Strategies here are to merge all the stylesheet, javascript, and component files into the main HTML file, similar to the SPA files described in section 8.1. Currently, there are no Reken-specific tools that automate this.


## 8.2.5 Optimize Images

Compress and optimize images to reduce their file size without sacrificing quality. This is crucial for faster page loading. Besides having the images set to the closest resolution they are being shown in the browser, there are also optimizer tools to remove metadata and other optimizations to make the images smaller.


## 8.3 Debugging and Troubleshooting

Debugging and troubleshooting are integral parts of the development process. Reken provides tools and techniques to facilitate this process. Here's how to effectively debug and troubleshoot Reken-based project, when a page does not or partially render.

## 8.3.1 Validate your HTML

Use your editor's HTML formatting tools to check your HTML's validity. Double-check that all HTML opening tags have closing tags and that all attribute quotes have closing quotes.

>**Note** The browser sometimes adds tags to the HTML to make it valid. For example, typically, a `tbody` tag is added between the `table` and `tr` tags. This can trip you up when you add a `data-for` attribute on the `table` element, which should be on the `tbody` element.

## 8.3.2 Browser Developer Tools

Use your browser's developer tools to inspect the DOM, examine network requests, and debug JavaScript code. You can set breakpoints and step through your code for debugging.

## 8.3.3. Logging

Implement logging in your Reken-based code to track the flow of your application and identify issues. Use `console.log()` statements to output messages to the browser console.

## 8.3.4 Error Handling

Properly handle errors in your JavaScript code. Use `try...catch` blocks to catch and manage exceptions. This prevents unhandled errors from breaking your application.

## 8.3.5 Testing

Write tests for your Reken components and functions. Automated tests help identify issues early in the development process.

## 8.3.6 Community Support

Take advantage of the Reken community for assistance. Many developers share their experiences and solutions to common issues in online forums and documentation. 

Use the [Reken GitHub Discussions](https://github.com/hbroek/reken/discussions) if you have questions, want to share ideas, or have open-ended conversations about the project. Use [Reken GitHub discussions](https://github.com/hbroek/reken/discussions) for the following topics:

1. **Usage and Implementation:** If you have questions about how to use a particular feature of the product or how to implement it in your projects.

2. **Feature Requests:** You can discuss potential new features or improvements to the product.

3. **General Queries:** For broader questions about the product, such as its roadmap, compatibility with other tools, or best practices.

4. **Community Support:** It's a great place to get help from the community, engage with other users, and share your own experiences or solutions.

However, it's important to note that Reken GitHub Discussions is not the ideal place for:

- **Reporting Bugs:** These are usually better reported in the Issues section, where they can be tracked and resolved systematically.
- **Filing Enhancement requests:** These are also better reported in the Issues section as a Feature Request so that they, like bugs, can be tracked and resolved systematically.
- **Confidential or Sensitive Questions:** Public discussions are visible to everyone, so it's not suitable for questions that involve sensitive or proprietary information.

## 8.3.7 Summary

By following these best practices, you can structure your Reken-based projects effectively, optimize their performance, and efficiently debug and troubleshoot any issues that may arise during development.



# Chapter 9: FAQs

In this chapter, we'll address common questions and provide troubleshooting tips related to Reken. These FAQs are designed to help you understand Reken better and overcome common challenges that developers may face.

## 9.1 Common Questions and Answers

### Q1: What is Reken, and how does it differ from other JavaScript frameworks?

**A1:** Reken is a lightweight library for creating dynamic web pages using HTML, CSS, and a sprinkling of JavaScript. It stands out from other JavaScript frameworks by focusing on simplicity and ease of use. Unlike more complex frameworks like React or Angular, Reken allows you to work with standard HTML and only requires minimal JavaScript code. It's an excellent choice for developers who want to add interactivity to their web pages without the learning curve of a full-fledged framework.

### Q2: Is Reken suitable for building complex web applications?

**A2:** Reken is best suited for projects where simplicity and ease of development are essential. While it can create dynamic and interactive web applications, it may only provide some of the advanced features and optimizations of larger full-stack frameworks.

### Q3: Can I use Reken with other JavaScript libraries or frameworks?

**A3:** It depends; Reken can be used alongside other JavaScript libraries. Reken, however, does require that none of the DOM elements or its descendant that have Reken attributes are changed.

## 9.2 Troubleshooting Tips

### Issue: My dynamic content isn't updating as expected.

**Solution:** Ensure you've correctly set up Reken attributes on the HTML elements you want to make dynamic. Double-check the expressions and values used in the attributes, and ensure they're updating as intended in your JavaScript code. You can use browser developer tools to inspect the DOM and see if the attributes are applied correctly. Or use the console to check it there are any errors.

### Issue: I'm encountering errors when working with REST API calls.

**Solution:** When using Reken for REST API calls, check the following:
- Ensure that the REST endpoint URL is correctly formatted and accessible.
- Double-check your REST call syntax, including the variable names and object properties.
- Handle errors gracefully by implementing error-checking and error messages in your code.

### Issue: My Reken components are not rendering as expected.

**Solution:** When working with components, ensure you've defined them correctly using the `data-component` attribute in a `template` element and that the component's HTML and JavaScript code are structured appropriately. Check for any console errors that may provide insights into the issue.

### Issue: My web page is not responding to user input as expected.

**Solution:** Review your event listeners and their associated functions if you're having trouble with user input. Ensure your JavaScript code for handling user interactions is correctly linked to Reken attributes such as `data-value` or `data-on-`.

For more specific troubleshooting, refer to Reken's documentation and community forums, or seek assistance from the Reken community.

By addressing these common questions and following the troubleshooting tips, you can navigate challenges and enhance your experience with Reken.



# Chapter 10: Resources

In this chapter, we'll explore the various resources available for Reken, including demos, the Reken REPL (Read-Eval-Print Loop), and community support. These resources are valuable for developers who want to learn, experiment, and get help with Reken.

## 10.1 Reken Demos

Reken provides a collection of [demos](https://www.reken.dev/demo/index.html) that showcase its capabilities and help you understand how to use it in practice. These demos are practical examples for creating dynamic web pages, interactive forms, and other Reken applications. You can access these demos to see Reken in action and gain insights into its features. You can find the demos on the [Reken.dev](https://reken.dev) website under the link [Demos](https://www.reken.dev/demo/index.html)

## 10.2 Reken REPL (Read-Eval-Print Loop)

The [Reken REPL](https://www.reken.dev/repl/repl.html) is an interactive environment that allows you to experiment with Reken code in real time. It's a powerful tool for learning and testing Reken features, attributes, and expressions. It comes with a number of existing snippets that you can tweak, and you also can use the REPL to write and execute your Reken code snippets. The REPL allows you to see the results immediately and explore different use cases. It's particularly useful for trying new ideas and getting hands-on experience with Reken. The REPL can also be found on the [Reken.dev](https://reken.dev) under [REPL](https://www.reken.dev/repl/repl.html)

## 10.3 Community and Support

One of the strengths of any open-source project is its community. Reken has a growing community of developers, designers, and users passionate about the framework. Here's how you can engage with the Reken community:

### GitHub Repository

The official [Reken GitHub repository](https://github.com/hbroek/reken) is valuable for accessing the framework's source code, contributing to its development, and reporting issues or bugs. If you encounter problems or have suggestions for improvements, the GitHub repository is the place to engage with the core development team and the broader Reken community.

### Documentation

Always refer to the official Reken documentation for in-depth information on how to use the framework. The documentation provides explains Reken attributes, features, and best practices. It's a comprehensive resource for both beginners and experienced developers. On the [Reken.dev](https://reken.dev) website you will find a [Readme](https://www.reken.dev/dist/README.html) and this [Reken Developer Guide](https://www.reken.dev/dist/documentation/developer-guide/toc.html).

### Tutorials and Blog Posts

Watch for tutorials and blog posts created by the Reken community. These resources often offer step-by-step guides, tips, and real-world examples to help you become proficient with Reken. Henry van den Broek, the Reken Maintainer, has a [blog](https://blog.henryvandenbroek.com/), where he also occasionally [blogs about Reken](https://blog.henryvandenbroek.com/tag/tech/) and specifically the applications he creates based on Reken.

### Application Gallery

To get a feel of the applications you can build with Reken, check out the [blog](https://blog.henryvandenbroek.com/tag/tech/) mentioned in the previous section. Also [Reken.dev](https://reken.dev) has a list of applications built with Reken.

Of course, there is the almost mandatory [TodoMVC reference implementation](https://www.henryvandenbroek.com/apps/reken-todomvc/index.html) that every self-respecting Web framework has implemented.

You can also find the [2022 Advent of Javascript coding challenge](https://hbroek.github.io/AOJ-Reken/), with 24 different little mini-apps. All the sources for these mini-apps are available on [github](https://github.com/hbroek/AOJ-Reken).

On the Reken website, you can also find released applications (games, utilities, learning tools) that are live on the web; some of them are also available as applications on the [Apple App store](https://apps.apple.com/us/developer/henry-van-den-broek/id1083257041) and the [Google Play store](https://play.google.com/store/apps/dev?id=8814357367682609687).

### Contribute to Reken

If you're passionate about Reken and want to contribute to its growth, consider participate in the project. You can help by writing documentation, creating demos, submitting code enhancements, or assisting fellow community members. Your contributions are highly valued and can benefit the entire Reken community.

With the support of these resources and the Reken community, you can confidently explore, learn, and create dynamic web pages and applications using Reken. Whether you're a beginner or an experienced developer, Reken offers a welcoming and supportive environment for your web development journey. Check out the [Contributing.md](https://github.com/hbroek/reken/blob/main/CONTRIBUTING.md) document.



# Chapter 11: License

Reken is an open-source project released under the terms of an open-source license. The license provides guidelines on using, modifying, and distributing the software. It's important to understand and adhere to the terms of the license when working with Reken.

Reken is released under the **MIT License**, a permissive open-source license. Here's an overview of the key points of the MIT License:

**MIT License (MIT)**

```
The MIT License (MIT)

Copyright (c) 2021, Hendrik van den Broek

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS," WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES, OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT, OR OTHERWISE, ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

In summary, the MIT License allows you to:

- Use Reken for any purpose, whether it's for personal, academic, or commercial use.
- Modify the source code to suit your needs.
- Distribute Reken as part of your software, even for commercial applications.
- Include Reken in open-source projects.

However, the MIT License comes with some responsibilities:

- You must include the original copyright notice and permission notice in any copies or substantial portions of the software.
- Reken is provided "as is" without any warranties, and the authors or copyright holders are not liable for any claims, damages, or liabilities.

Please note that this is a simplified summary of the MIT License. The actual text of the license, as shown above, is the legally binding document. If you plan to use Reken in your projects, it's advisable to review the full license to ensure that you comply with its terms.

By using Reken, you agree to be bound by the terms of the MIT License. It's essential to respect the open-source nature of the project and contribute back to the community whenever possible.

For the most up-to-date and detailed information on the Reken license, you should refer to the "LICENSE" file provided in the Reken repository.



# Chapter 12: Acknowledgments

Reken is the result of the collective effort and contributions of many individuals and the support of various communities. This chapter serves as a platform to acknowledge and give credit to those who have played a significant role in the development and success of Reken.

We want to extend our heartfelt gratitude to:

- **The Open Source Community**: With the vibrant and passionate open-source community, Reken is where it is today. Countless developers and enthusiasts have contributed through code, feedback, and discussions, making Reken a more robust and user-friendly tool.

- **The Users and Enthusiasts**: To all the users who have adopted and embraced Reken in their projects, thank you. Your feedback and real-world usage have driven the improvement and refinement of the framework.

- **Contributors**: A special thanks to all the individuals who have actively contributed to the development of Reken. Your code, documentation, and expertise have been invaluable.

- **Beta Testers**: To those who participated in testing Reken during its early stages, your valuable insights helped shape the of the project's direction.

- **Documentation Authors**: The authors who have worked on the documentation and educational materials for Reken have made it more accessible and easier for a broader audience.

- **Families and Friends**: We acknowledge the understanding and support of our families and friends who have patiently tolerated late-night coding sessions and passionate conversations about Reken.

- **The Future Contributors**: We are grateful for the future contributors who will continue to enhance and expand Reken. We look forward to your valuable contributions and feedback.

This acknowledgment is a tribute to all who have been a part of Reken, directly or indirectly. Your collective efforts have made Reken an exciting and innovative tool for web development. The project's success is a testament to the power of open source and the collaborative spirit of the software development community. Thank you for being a part of the Reken journey.



# Chapter 13: Contact

If you have any questions or feedback or need assistance related to Reken, we're here to help. Feel free to reach out to the Reken team through the following channels:

- **Official Website**: Visit the [Reken official website](https://reken.dev) for the latest information, documentation, and resources.

- **GitHub Repository**: You can find the source code of Reken and report issues or contribute to our [GitHub repository](https://github.com/rekenjs/reken).

The Reken team values your input and is eager to assist you. Whether you're just starting with Reken or an experienced user, don't hesitate to reach out. Your questions, feedback, and contributions are important to us, and we're committed to supporting you in your journey with Reken.



# Chapter 14: Appendix

In this appendix, additional technical details and notes can help you dive deeper into Reken or address specific use cases and scenarios. While the core chapters of this documentation cover the essentials, the information here serves as a reference for more advanced or specialized requirements.

## 14.1. Accessing the Document Object Model (DOM)

Reken interacts with the Document Object Model (DOM) to update and manipulate web page content. Understanding how Reken accesses the DOM can help you better manage your web applications.

- **Automatic DOM Updates**: Reken automatically updates the DOM as needed based on the changes to your data and the specified attributes. This simplifies the process of maintaining a dynamic web page.

- **Access to DOM Elements**: You can access DOM elements via Reken by specifying a javascript variable to the `data-ref` attribute. This JavaScript variable, provides direct access to the corresponding DOM element.

- **DOM Manipulation**: Through Reken attributes like `data-text`, `data-html`, and `data-style`, you can efficiently manipulate the content and style of DOM elements.

## 14.2. Performance Optimization

For optimal performance, consider the following tips when using Reken in your web projects:

- **Minimize DOM Updates**: Excessive DOM updates can impact performance. Use Reken's automatic updating feature to ensure only necessary changes are applied to the DOM.

- **Use `data-calc` Sparingly**: While the `data-calc` attribute is powerful for creating dynamic calculations, use it cautiously. Frequent calculations may lead to unnecessary updates.

- **Efficient Rendering**: When working with large datasets, consider efficient rendering techniques like virtual scrolling to avoid rendering all elements at once.

## 14.3. Debugging and Troubleshooting

As with any development framework, debugging and troubleshooting are important aspects of working with Reken:

- **Browser Console**: To debug Reken applications, use your browser's developer tools and the JavaScript console. It will display error messages or log output, helping you identify issues.

- **Monitor Network Requests**: When working with REST APIs, monitor network requests in the browser's network tab to ensure your API calls are successful and to troubleshoot any issues.

- **Error Handling**: Implement proper handling when dealing with REST requests or asynchronous operations to provide a smooth user experience.

- **Community Forums**: If you encounter problems, visit the Reken community forums to seek help from other developers who may have faced similar challenges.

## 14.4. Compatibility

Reken relies on ES6 features and, therefore, is compatible with modern web browsers, including Chrome, Safari, Firefox, and Edge. Ensure your target browser supports these features to take full advantage of Reken.

## 14.5. Security Considerations

When building web applications with Reken, keep security in mind. Specifically, when using REST APIs, validate and sanitize data to prevent security vulnerabilities. Protect your applications against common web security threats like cross-site scripting (XSS) and cross-site request forgery (CSRF).

By adhering to best practices and regularly updating your dependencies, you can create secure and robust web applications with Reken.

These technical details and notes complement the core chapters of this documentation, assisting you in using Reken effectively and securely in your projects.

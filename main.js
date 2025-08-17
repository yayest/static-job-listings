"use strict";

const app = document.getElementById("app");
const jobs = document.getElementById("jobs");
const filters = document.getElementById("filters");
const fragment = document.createDocumentFragment();

function filterExpanded() {
  const filters = document.getElementById("filters");
  const filter = filters.closest(".filter");
  filters.children.length
    ? filter.setAttribute("aria-expanded", true)
    : filter.removeAttribute("aria-expanded");
}

function jobIncludes(jobs, nameFiltered, element) {
  return jobs.filter((job) => job[nameFiltered].includes(element));
}

function arrayMerge(a, b) {
  return [...new Set([...a, ...b])];
}

function jobFilters(jobs, name, element) {
  return jobs.filter((job) => job[name] === element);
}

function view() {
  jobs.innerHTML = "";

  const itemsFilterLanguages = JSON.parse(filters.dataset.languages);
  const itemsFilterTools = JSON.parse(filters.dataset.tools);
  const itemsFilterRole = JSON.parse(filters.dataset.role);
  const itemsFilterLevel = JSON.parse(filters.dataset.level);

  getJsonFromFile("./data.json").then((data) => {
    let filteredJobs = [];
    let countFilterLanguages = 0;
    let countFilterTools = 0;
    let countFilterRole = 0;
    let countFilterLevel = 0;
    if (data) {
      if (itemsFilterLanguages.length > 0) {
        itemsFilterLanguages.forEach((element) => {
          if (countFilterLanguages > 0) {
            let filteredJobs2 = jobIncludes(data, "languages", element);

            filteredJobs = arrayMerge(filteredJobs, filteredJobs2);
            return;
          }

          if (countFilterLevel || countFilterRole || countFilterTools) {
            filteredJobs = jobIncludes(filteredJobs, "languages", element);
            return;
          }

          filteredJobs = jobIncludes(data, "languages", element);
          countFilterLanguages++;
        });
      }
      if (itemsFilterTools.length > 0) {
        itemsFilterTools.forEach((element) => {
          if (countFilterTools > 0) {
            let filteredJobs2 = jobIncludes(data, "tools", element);

            filteredJobs = arrayMerge(filteredJobs, filteredJobs2);
            return;
          }

          if (countFilterLevel || countFilterRole || countFilterLanguages) {
            filteredJobs = jobIncludes(filteredJobs, "tools", element);
            return;
          }

          filteredJobs = jobIncludes(data, "tools", element);
          countFilterTools++;
        });
      }

      if (itemsFilterRole.length > 0) {
        itemsFilterRole.forEach((element) => {
          if (countFilterRole > 0) {
            let filteredJobs2 = jobFilters(data, "role", element);

            filteredJobs = arrayMerge(filteredJobs, filteredJobs2);
            return;
          }

          if (countFilterLanguages || countFilterLevel || countFilterTools) {
            filteredJobs = jobFilters(filteredJobs, "role", element);
            return;
          }

          filteredJobs = jobFilters(data, "role", element);
          countFilterRole++;
        });
      }

      if (itemsFilterLevel.length > 0) {
        itemsFilterLevel.forEach((element) => {
          if (countFilterLevel > 0) {
            let filteredJobs2 = jobFilters(data, "level", element);

            filteredJobs = arrayMerge(filteredJobs, filteredJobs2);
            return;
          }

          if (countFilterLanguages || countFilterRole || countFilterTools) {
            filteredJobs = jobFilters(filteredJobs, "level", element);
            return;
          }

          filteredJobs = jobFilters(data, "level", element);
          countFilterLevel++;
        });
      }

      if (filteredJobs.length === 0) {
        data.forEach((job) => {
          fragment.appendChild(appendItem(job));
        });
        jobs.appendChild(fragment);
        return;
      }

      filteredJobs.forEach((job) => {
        fragment.appendChild(appendItem(job));
      });
      jobs.appendChild(fragment);
    } else {
      console.log("Failed to retrieve JSON.");
    }
  });
}

view();

app.addEventListener("click", (event) => {
  if (event.target.closest(".filters > label")) {
    if (event.target.value) {
      if (document.querySelector(`#filters [value=${event.target.value}]`))
        return;

      filters.innerHTML += `<label><input type="checkbox" name="${event.target.name}" value="${event.target.value}" checked/>${event.target.value}</label>`;
      filterExpanded();

      let attr = filters.getAttribute(`data-${event.target.name}`);
      if (attr) {
        let arr = JSON.parse(attr);
        arr.push(event.target.value);
        filters.setAttribute(`data-${event.target.name}`, JSON.stringify(arr));
      } else {
        let arr = [event.target.value];
        filters.setAttribute(`data-${event.target.name}`, JSON.stringify(arr));
      }

      view();
    }
  }

  if (event.target.closest("#filters > label")) {
    const attributes = event.target.children[0].attributes;

    let attr = filters.getAttribute(`data-${attributes.name.value}`);
    let arr = JSON.parse(attr).filter(
      (item) => item !== attributes.value.value
    );
    filters.setAttribute(`data-${attributes.name.value}`, JSON.stringify(arr));

    event.target.remove();
    filterExpanded();
    view();
  }

  if (event.target.matches("button")) {
    filters.dataset.languages = JSON.stringify([]);
    filters.dataset.tools = JSON.stringify([]);
    filters.dataset.role = JSON.stringify([]);
    filters.dataset.level = JSON.stringify([]);

    filters.innerHTML = "";
    filterExpanded();
    view();
  }
});

async function getJsonFromFile(url) {
  try {
    const response = await fetch(url); // Make the network request
    if (!response.ok) {
      // Check if the request was successful
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json(); // Parse the response body as JSON
    return data;
  } catch (error) {
    console.error("Error fetching JSON:", error);
    return null;
  }
}

function appendItem(element) {
  const item = document.getElementById("item").cloneNode(true).content;
  const div = item.querySelector(".item");
  const img = item.querySelector(".logo");
  const company = item.querySelector(".company");
  const position = item.querySelector(".position");
  const info = item.querySelector(".info");
  const filters = item.querySelector(".filters");

  company.textContent = element.company;
  if (element.new) {
    div.setAttribute("data-new", true);
    company.innerHTML += `<span class="new">new!</span>`;
  }

  if (element.featured) {
    div.setAttribute("data-featured", true);
    company.innerHTML += `<span class="featured">featured</span>`;
  }

  img.src = element.logo;
  img.alt = "logo " + element.company;
  position.textContent = element.position;
  info.innerHTML = `<span class="postedAt">${element.postedAt}</span><span class="contract">${element.contract}</span><span class="location">${element.location}</span>`;

  const role = `<label><input type="checkbox" name="role" value="${element.role}" />${element.role}</label>`;
  const level = `<label><input type="checkbox" name="level" value="${element.level}" />${element.level}</label>`;

  let languagesHTML = "";
  element.languages.forEach((language) => {
    languagesHTML += `<label><input type="checkbox" name="languages" value="${language}" />${language}</label>`;
  });

  let toolsHTML = "";
  if (element.tools) {
    element.tools.forEach((language) => {
      toolsHTML += `<label><input type="checkbox" name="tools" value="${language}" />${language}</label>`;
    });
  }

  filters.innerHTML = role + level + languagesHTML + toolsHTML;
  
  return item;
}

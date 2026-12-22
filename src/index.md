---
layout: default
---

# Google Cloud for AWS architects

I'm Emiliano Della Casa, an AWS Certified Solutions Architect – Professional learning Google Cloud in public.
Here I write about enterprise infrastructure on Google Cloud through the eyes of someone who knows AWS well:
networking, IAM, landing zones, GKE, Cloud Run, and the real systems I run on it.

## Latest posts

<ul>
  <% collections.posts.resources.sort_by(&:date).reverse.each do |post| %>
    <li>
      <a href="<%= post.relative_url %>"><%= post.data.title %></a>
      <small><%= post.date.strftime("%B %-d, %Y") %></small>
    </li>
  <% end %>
</ul>

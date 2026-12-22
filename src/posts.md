---
layout: page
title: Posts
---

<ul>
  <% collections.posts.resources.sort_by(&:date).reverse.each do |post| %>
    <li>
      <a href="<%= post.relative_url %>"><%= post.data.title %></a>
      <small><%= post.date.strftime("%B %-d, %Y") %></small>
    </li>
  <% end %>
</ul>

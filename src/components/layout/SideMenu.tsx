import { useState, useRef, useEffect, useCallback } from 'react';
import styles from './SideMenu.module.css';

interface SubMenuItem {
  id: string;
  label: string;
  badge?: string;
  children?: SubMenuItem[];
}

interface NavItemData {
  id: string;
  label: string;
  icon: React.ReactNode;
  subMenu?: SubMenuItem[];
}

function InicioIcon() {
  return (
    <svg viewBox="0 0 23.64 21" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path opacity="0.12" d="M8.687 20.475V13.117H14.993V20.475" fill="currentColor" />
      <path d="M23.418 9.997C23.705 10.243 23.705 10.654 23.459 10.941C23.253 11.229 22.843 11.229 22.555 10.982L21.036 9.628V17.716C21.036 19.563 19.558 21 17.752 21H5.928C4.08 21 2.643 19.563 2.643 17.716V9.628L1.083 10.982C0.796 11.229 0.385 11.229 0.18 10.941C-0.066 10.654-0.066 10.243 0.221 9.997L11.388 0.185C11.635-0.062 12.004-0.062 12.25 0.185L23.418 9.997ZM5.928 19.686H8.555V13.117C8.555 12.419 9.13 11.804 9.869 11.804H13.81C14.508 11.804 15.124 12.419 15.124 13.117V19.686H17.752C18.819 19.686 19.722 18.824 19.722 17.716V8.478L11.84 1.54L3.957 8.478V17.716C3.957 18.824 4.819 19.686 5.928 19.686ZM9.869 19.686H13.81V13.117H9.869V19.686Z" fill="currentColor" />
    </svg>
  );
}

function JornadaIcon() {
  return (
    <svg viewBox="0 0 18.3 19.3" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M14.65 1.3C13.39 1.3 12.3 2.4 12.3 3.844C12.3 4.138 12.436 4.614 12.712 5.229C12.978 5.821 13.337 6.466 13.705 7.07C14.043 7.625 14.382 8.136 14.65 8.526C14.918 8.136 15.257 7.625 15.595 7.07C15.963 6.466 16.323 5.821 16.588 5.229C16.864 4.614 17 4.138 17 3.844C17 2.4 15.91 1.3 14.65 1.3ZM14.65 9.65L14.128 10.037L14.125 10.034L14.118 10.024L14.092 9.988C14.069 9.957 14.036 9.911 13.994 9.853C13.909 9.736 13.79 9.568 13.647 9.361C13.361 8.947 12.978 8.376 12.595 7.746C12.213 7.119 11.823 6.423 11.526 5.761C11.239 5.121 11 4.431 11 3.844C11 1.76 12.597 0 14.65 0C16.704 0 18.3 1.76 18.3 3.844C18.3 4.431 18.061 5.121 17.774 5.761C17.478 6.423 17.087 7.119 16.705 7.746C16.322 8.376 15.939 8.947 15.653 9.361C15.51 9.568 15.391 9.736 15.307 9.853C15.264 9.911 15.231 9.957 15.208 9.988L15.182 10.024L15.175 10.034L15.172 10.037C15.172 10.037 15.172 10.037 14.65 9.65Z" fill="currentColor" />
      <path fillRule="evenodd" clipRule="evenodd" d="M12.133 9.835C11.88 10.117 11.8 10.455 11.8 10.65V15.65C11.8 16.233 11.659 17.107 11.207 17.859C10.736 18.646 9.916 19.3 8.65 19.3C7.399 19.3 6.516 18.663 5.947 17.921C5.39 17.194 5.106 16.339 5.009 15.757L6.291 15.543C6.361 15.961 6.577 16.606 6.978 17.13C7.367 17.637 7.901 18 8.65 18C9.384 18 9.814 17.654 10.093 17.191C10.391 16.693 10.5 16.067 10.5 15.65V10.65C10.5 10.179 10.67 9.517 11.167 8.965C11.682 8.393 12.493 8 13.65 8V9.3C12.807 9.3 12.368 9.574 12.133 9.835Z" fill="currentColor" />
      <path opacity="0.12" d="M6.65 12.844C6.65 14.607 3.65 18.65 3.65 18.65C3.65 18.65 0.65 14.607 0.65 12.844C0.65 11.08 1.993 9.65 3.65 9.65C5.307 9.65 6.65 11.08 6.65 12.844Z" fill="currentColor" />
      <path opacity="0.12" d="M17.15 3.844C17.15 5.607 14.15 9.65 14.15 9.65C14.15 9.65 11.15 5.607 11.15 3.844C11.15 2.08 12.493 0.65 14.15 0.65C15.807 0.65 17.15 2.08 17.15 3.844Z" fill="currentColor" />
      <path fillRule="evenodd" clipRule="evenodd" d="M3.65 10.3C2.39 10.3 1.3 11.4 1.3 12.844C1.3 13.138 1.436 13.615 1.712 14.229C1.978 14.821 2.337 15.466 2.705 16.07C3.043 16.625 3.382 17.136 3.65 17.526C3.918 17.136 4.257 16.625 4.595 16.07C4.963 15.466 5.322 14.821 5.588 14.229C5.864 13.615 6 13.138 6 12.844C6 11.4 4.91 10.3 3.65 10.3ZM3.65 18.65L3.128 19.037L3.125 19.034L3.118 19.024L3.092 18.988C3.069 18.957 3.036 18.911 2.994 18.853C2.909 18.736 2.79 18.568 2.647 18.361C2.361 17.947 1.978 17.376 1.595 16.746C1.213 16.119 0.822 15.423 0.526 14.761C0.239 14.121 0 13.431 0 12.844C0 10.76 1.596 9 3.65 9C5.704 9 7.3 10.76 7.3 12.844C7.3 13.431 7.061 14.121 6.774 14.761C6.478 15.423 6.087 16.119 5.705 16.746C5.322 17.376 4.939 17.947 4.653 18.361C4.51 18.568 4.391 18.736 4.306 18.853C4.264 18.911 4.231 18.957 4.208 18.988L4.182 19.024L4.175 19.034L4.172 19.037C4.172 19.037 4.172 19.037 3.65 18.65Z" fill="currentColor" />
    </svg>
  );
}

function MarketplaceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="3" y="7" width="18" height="15" rx="4" opacity="0.12" fill="currentColor" />
      <path d="M18.5 7H5.5C4.12 7 3 8.12 3 9.5V19.5C3 20.88 4.12 22 5.5 22H18.5C19.88 22 21 20.88 21 19.5V9.5C21 8.12 19.88 7 18.5 7ZM19.5 19.5C19.5 20.05 19.05 20.5 18.5 20.5H5.5C4.95 20.5 4.5 20.05 4.5 19.5V9.5C4.5 8.95 4.95 8.5 5.5 8.5H18.5C19.05 8.5 19.5 8.95 19.5 9.5V19.5ZM16.5 7V5C16.5 3.62 15.38 2.5 14 2.5H10C8.62 2.5 7.5 3.62 7.5 5V7H9V5C9 4.45 9.45 4 10 4H14C14.55 4 15 4.45 15 5V7H16.5Z" fill="currentColor" />
    </svg>
  );
}

function EquipeIcon() {
  return (
    <svg viewBox="0 0 22.5 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="7.875" cy="4.5" rx="3.75" ry="4" opacity="0.12" fill="currentColor" />
      <path d="M9.633 10.688C13.008 10.688 15.75 13.43 15.75 16.805C15.75 17.473 15.188 18 14.52 18H1.195C0.527 18 0 17.473 0 16.805C0 13.43 2.707 10.688 6.082 10.688H9.633ZM14.52 16.875C14.555 16.875 14.625 16.84 14.625 16.805C14.625 14.063 12.375 11.813 9.633 11.813H6.082C3.34 11.813 1.125 14.063 1.125 16.805C1.125 16.84 1.16 16.875 1.195 16.875H14.52ZM7.875 9C5.379 9 3.375 6.996 3.375 4.5C3.375 2.039 5.379 0 7.875 0C10.336 0 12.375 2.039 12.375 4.5C12.375 6.996 10.336 9 7.875 9ZM7.875 1.125C6.012 1.125 4.5 2.672 4.5 4.5C4.5 6.363 6.012 7.875 7.875 7.875C9.703 7.875 11.25 6.363 11.25 4.5C11.25 2.672 9.703 1.125 7.875 1.125ZM13.184 8.473C12.938 8.332 12.832 7.98 13.008 7.734C13.148 7.453 13.5 7.348 13.781 7.523C14.203 7.77 14.66 7.875 15.188 7.875C16.734 7.875 18 6.645 18 5.063C18 3.516 16.734 2.25 15.188 2.25C14.836 2.25 14.52 2.32 14.238 2.426C13.957 2.531 13.606 2.391 13.5 2.074C13.395 1.793 13.57 1.477 13.852 1.371C14.273 1.23 14.73 1.125 15.188 1.125C17.332 1.125 19.125 2.918 19.125 5.063C19.125 7.242 17.332 9 15.188 9C14.484 9 13.781 8.824 13.184 8.473ZM17.227 11.25C20.145 11.25 22.5 13.606 22.5 16.523C22.5 17.332 21.797 18 20.988 18H17.438C17.121 18 16.875 17.754 16.875 17.438C16.875 17.156 17.121 16.875 17.438 16.875H20.988C21.199 16.875 21.375 16.734 21.375 16.523C21.375 14.238 19.512 12.375 17.227 12.375H15.75C15.434 12.375 15.188 12.129 15.188 11.813C15.188 11.531 15.434 11.25 15.75 11.25H17.227Z" fill="currentColor" />
    </svg>
  );
}

function OkrIcon() {
  return (
    <svg viewBox="0 0 22 19.25" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path opacity="0.12" d="M3.333 6.81C4.571 5.571 7.667 2.476 8.286 1.857C8.905 2.476 10.143 3.714 10.762 4.333C11.623 5.194 12 5.571 12.619 5.984L18.81 0V8.048V11.762C18.81 13.369 18.81 13.393 18.81 13.393C18.81 13.393 16.58 13.393 14.5 13.393H9.5H4.5C2.42 13.393 1 12.893 1 12.893C1 12.893 0.856 12.976 0.5 12.393C0.095 11.731 0 11.627 0 9.893L3.333 6.81Z" fill="currentColor" />
      <path d="M1.375 15.813C1.375 16.973 2.277 17.875 3.438 17.875H21.313C21.656 17.875 22 18.219 22 18.563C22 18.949 21.656 19.25 21.313 19.25H3.438C1.504 19.25 0 17.746 0 15.813V0.688C0 0.344 0.301 0 0.688 0C1.031 0 1.375 0.344 1.375 0.688V15.813ZM14.438 4.125H19.938C20.281 4.125 20.625 4.469 20.625 4.813V10.313C20.625 10.699 20.281 11 19.938 11C19.551 11 19.25 10.699 19.25 10.313V6.488L14.223 11.516C13.965 11.773 13.492 11.773 13.234 11.516L9.582 7.863L5.285 12.203C5.027 12.461 4.555 12.461 4.297 12.203C4.039 11.945 4.039 11.473 4.297 11.215L9.109 6.402C9.367 6.145 9.84 6.145 10.098 6.402L13.75 10.055L18.262 5.5H14.438C14.051 5.5 13.75 5.199 13.75 4.813C13.75 4.469 14.051 4.125 14.438 4.125Z" fill="currentColor" />
    </svg>
  );
}

function DesempenhoIcon() {
  return (
    <svg viewBox="0 0 19.25 19.25" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6.875" y="0" width="4" height="18" rx="1.6" opacity="0.12" fill="currentColor" />
      <path d="M10.313 0C11.43 0 12.375 0.945 12.375 2.063V17.188C12.375 18.348 11.43 19.25 10.313 19.25H8.938C7.777 19.25 6.875 18.348 6.875 17.188V2.063C6.875 0.945 7.777 0 8.938 0H10.313ZM10.313 1.375H8.938C8.551 1.375 8.25 1.719 8.25 2.063V17.188C8.25 17.574 8.551 17.875 8.938 17.875H10.313C10.656 17.875 11 17.574 11 17.188V2.063C11 1.719 10.656 1.375 10.313 1.375ZM3.438 8.25C4.555 8.25 5.5 9.195 5.5 10.313V17.188C5.5 18.348 4.555 19.25 3.438 19.25H2.063C0.902 19.25 0 18.348 0 17.188V10.313C0 9.195 0.902 8.25 2.063 8.25H3.438ZM3.438 9.625H2.063C1.676 9.625 1.375 9.969 1.375 10.313V17.188C1.375 17.574 1.676 17.875 2.063 17.875H3.438C3.781 17.875 4.125 17.574 4.125 17.188V10.313C4.125 9.969 3.781 9.625 3.438 9.625ZM13.75 4.813C13.75 3.695 14.652 2.75 15.813 2.75H17.188C18.305 2.75 19.25 3.695 19.25 4.813V17.188C19.25 18.348 18.305 19.25 17.188 19.25H15.813C14.652 19.25 13.75 18.348 13.75 17.188V4.813ZM15.125 4.813V17.188C15.125 17.574 15.426 17.875 15.813 17.875H17.188C17.531 17.875 17.875 17.574 17.875 17.188V4.813C17.875 4.469 17.531 4.125 17.188 4.125H15.813C15.426 4.125 15.125 4.469 15.125 4.813Z" fill="currentColor" />
    </svg>
  );
}

function FeedbackIcon() {
  return (
    <svg viewBox="0 0 23.77 19" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path opacity="0.12" d="M13.665 6C13.665 9.314 10.606 12 6.833 12C6.053 12 5.304 11.885 4.606 11.674C4.341 11.594 4.209 11.554 4.12 11.539C4.026 11.523 3.975 11.518 3.88 11.518C3.789 11.517 3.685 11.53 3.477 11.554L0 13L0.443 8.987C0.494 8.79 0.52 8.691 0.526 8.604C0.532 8.513 0.529 8.462 0.512 8.372C0.496 8.285 0.448 8.159 0.352 7.906C0.124 7.307 0 6.666 0 6C0 2.686 3.059 0 6.833 0C10.606 0 13.665 2.686 13.665 6Z" fill="currentColor" />
      <path d="M15.46 6.531C15.46 10.168 11.971 13.063 7.741 13.063C6.962 13.063 6.256 12.988 5.551 12.803C4.512 13.508 2.879 14.25 0.876 14.25C0.542 14.25 0.208 14.065 0.059 13.731C-0.052 13.397-0.015 13.025 0.245 12.766C0.245 12.766 1.135 11.801 1.692 10.613C0.653 9.5 0.022 8.09 0.022 6.531C0.022 2.932 3.473 0 7.741 0C11.971 0 15.46 2.932 15.46 6.531ZM7.741 11.875C11.34 11.875 14.272 9.5 14.272 6.531C14.272 3.6 11.34 1.188 7.741 1.188C4.104 1.188 1.21 3.6 1.21 6.531C1.21 7.719 1.655 8.869 2.546 9.797L3.102 10.391L2.768 11.133C2.397 11.912 1.915 12.58 1.581 13.063C2.991 12.914 4.141 12.32 4.921 11.838L5.329 11.541L5.848 11.652C6.442 11.801 7.11 11.875 7.741 11.875ZM22.51 16.18C22.993 16.959 23.512 17.516 23.512 17.553C23.735 17.775 23.809 18.147 23.698 18.481C23.549 18.815 23.215 19 22.881 19C21.657 19 20.618 18.74 19.727 18.369C18.762 18.777 17.723 19 16.647 19C13.27 19 10.487 16.922 9.708 14.065C10.116 13.99 10.524 13.879 10.895 13.768C11.526 16.106 13.827 17.813 16.647 17.813C17.538 17.813 18.391 17.627 19.245 17.293L19.69 17.07L20.173 17.256C20.84 17.553 21.508 17.738 22.176 17.813C21.991 17.553 21.731 17.182 21.508 16.811L21.063 16.106L21.546 15.475C22.214 14.584 22.585 13.545 22.585 12.469C22.585 9.537 19.913 7.125 16.647 7.125C16.61 7.125 16.61 7.162 16.61 7.162C16.61 6.939 16.647 6.754 16.647 6.531C16.647 6.346 16.61 6.16 16.61 5.975C16.61 5.975 16.61 5.938 16.647 5.938C20.581 5.938 23.772 8.869 23.772 12.469C23.772 13.842 23.29 15.141 22.51 16.18Z" fill="currentColor" />
    </svg>
  );
}

function SucessaoIcon() {
  return (
    <svg viewBox="0 0 23.75 19" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="8.313" cy="4.75" rx="4.5" ry="4" opacity="0.12" fill="currentColor" />
      <path d="M10.168 11.281C13.731 11.281 16.625 14.176 16.625 17.738C16.625 18.443 16.031 19 15.326 19H1.262C0.557 19 0 18.443 0 17.738C0 14.176 2.857 11.281 6.42 11.281H10.168ZM15.326 17.813C15.363 17.813 15.438 17.775 15.438 17.738C15.438 14.844 13.063 12.469 10.168 12.469H6.42C3.525 12.469 1.188 14.844 1.188 17.738C1.188 17.775 1.225 17.813 1.262 17.813H15.326ZM8.313 9.5C5.678 9.5 3.563 7.385 3.563 4.75C3.563 2.152 5.678 0 8.313 0C10.91 0 13.063 2.152 13.063 4.75C13.063 7.385 10.91 9.5 8.313 9.5ZM8.313 1.188C6.346 1.188 4.75 2.82 4.75 4.75C4.75 6.717 6.346 8.313 8.313 8.313C10.242 8.313 11.875 6.717 11.875 4.75C11.875 2.82 10.242 1.188 8.313 1.188ZM23.156 7.719C23.453 7.719 23.75 8.016 23.75 8.313C23.75 8.646 23.453 8.906 23.156 8.906H20.781V11.281C20.781 11.615 20.484 11.875 20.188 11.875C19.854 11.875 19.594 11.615 19.594 11.281V8.906H17.219C16.885 8.906 16.625 8.646 16.625 8.313C16.625 8.016 16.885 7.719 17.219 7.719H19.594V5.344C19.594 5.047 19.854 4.75 20.188 4.75C20.484 4.75 20.781 5.047 20.781 5.344V7.719H23.156Z" fill="currentColor" />
    </svg>
  );
}

function PesquisaIcon() {
  return (
    <svg viewBox="0 0 16.5 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7.563" cy="13.063" r="3.5" opacity="0.12" fill="currentColor" />
      <path d="M15.684 5.414C16.199 5.93 16.5 6.617 16.5 7.348V19.25C16.5 20.797 15.254 22 13.75 22H2.75C1.203 22 0 20.797 0 19.25V2.75C0 1.246 1.203 0 2.75 0H9.152C9.883 0 10.57 0.301 11.086 0.816L15.684 5.414ZM9.625 1.504V6.188C9.625 6.574 9.926 6.875 10.313 6.875H14.996C14.953 6.703 14.867 6.531 14.695 6.359L10.141 1.805C9.969 1.633 9.797 1.547 9.625 1.504ZM15.125 19.25V8.25H10.313C9.152 8.25 8.25 7.348 8.25 6.188V1.375H2.75C1.977 1.375 1.375 2.02 1.375 2.75V19.25C1.375 20.023 1.977 20.625 2.75 20.625H13.75C14.48 20.625 15.125 20.023 15.125 19.25ZM3.438 13.063C3.438 10.828 5.285 8.938 7.563 8.938C9.797 8.938 11.688 10.828 11.688 13.063C11.688 13.965 11.387 14.781 10.914 15.469L13.535 18.09C13.793 18.348 13.793 18.82 13.535 19.078C13.406 19.207 13.234 19.25 13.063 19.25C12.848 19.25 12.676 19.207 12.547 19.078L9.926 16.457C9.238 16.93 8.422 17.188 7.563 17.188C5.285 17.188 3.438 15.34 3.438 13.063ZM10.313 13.063C10.313 11.559 9.066 10.313 7.563 10.313C6.016 10.313 4.813 11.559 4.813 13.063C4.813 14.609 6.016 15.813 7.563 15.813C9.066 15.813 10.313 14.609 10.313 13.063Z" fill="currentColor" />
    </svg>
  );
}

function TreinamentoIcon() {
  return (
    <svg viewBox="0 0 23.75 16.61" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path opacity="0.12" d="M11.394 0.109C11.249 0.049 11.177 0.02 11.101 0.008C11.034-0.003 10.966-0.003 10.899 0.008C10.823 0.02 10.751 0.049 10.607 0.109L0 4.5L10.607 8.891C10.751 8.951 10.823 8.98 10.899 8.992C10.966 9.003 11.034 9.003 11.101 8.992C11.177 8.98 11.249 8.951 11.394 8.891L22 4.5L11.394 0.109Z" fill="currentColor" />
      <path d="M22.897 3.878C23.416 4.063 23.75 4.435 23.75 5.028C23.75 5.585 23.416 6.03 22.897 6.216L12.283 10.001C12.135 10.075 11.986 10.075 11.838 10.075C11.727 10.075 11.578 10.075 11.43 10.001L2.969 6.958V10.669L4.119 15.901C4.156 16.087 4.119 16.273 4.008 16.384C3.896 16.532 3.711 16.606 3.525 16.606H1.188C1.002 16.606 0.816 16.532 0.705 16.421C0.594 16.273 0.557 16.087 0.594 15.901L1.781 10.743V6.55L0.816 6.179C0.297 5.993 0 5.511 0 5.028C0 4.509 0.297 4.063 0.816 3.878L11.43 0.056C11.69-0.019 12.023-0.019 12.283 0.056L22.897 3.878ZM1.93 15.419H2.82L2.375 13.452L1.93 15.419ZM11.838 8.888L22.563 5.028L11.875 1.206L1.188 5.028L2.932 5.696L11.69 2.987C11.986 2.913 12.32 3.062 12.432 3.396C12.506 3.692 12.357 4.026 12.023 4.138L4.787 6.364L11.838 8.888ZM17.887 9.519C18.221 9.444 18.518 9.704 18.555 10.001L18.963 13.23C19.074 14.083 18.592 14.899 17.738 15.308C15.957 16.124 13.953 16.569 11.949 16.606H11.801C9.76 16.569 7.756 16.124 5.975 15.308C5.121 14.899 4.639 14.083 4.75 13.23L5.158 10.001C5.195 9.704 5.492 9.444 5.826 9.519C6.16 9.556 6.383 9.853 6.346 10.187L5.938 13.378C5.863 13.712 6.086 14.046 6.457 14.231C8.09 14.974 9.945 15.382 11.801 15.419H11.912C13.768 15.382 15.623 14.974 17.256 14.231C17.627 14.046 17.85 13.712 17.775 13.378L17.367 10.187C17.33 9.853 17.553 9.556 17.887 9.519Z" fill="currentColor" />
    </svg>
  );
}

function SmartappsIcon() {
  return (
    <svg viewBox="0 0 19.94 19.94" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6.188 0C7.305 0 8.25 0.945 8.25 2.063V6.188C8.25 7.348 7.305 8.25 6.188 8.25H2.063C0.902 8.25 0 7.348 0 6.188V2.063C0 0.945 0.902 0 2.063 0H6.188ZM6.188 1.375H2.063C1.676 1.375 1.375 1.719 1.375 2.063V6.188C1.375 6.574 1.676 6.875 2.063 6.875H6.188C6.531 6.875 6.875 6.574 6.875 6.188V2.063C6.875 1.719 6.531 1.375 6.188 1.375ZM6.188 11C7.305 11 8.25 11.945 8.25 13.063V17.188C8.25 18.348 7.305 19.25 6.188 19.25H2.063C0.902 19.25 0 18.348 0 17.188V13.063C0 11.945 0.902 11 2.063 11H6.188ZM6.188 12.375H2.063C1.676 12.375 1.375 12.719 1.375 13.063V17.188C1.375 17.574 1.676 17.875 2.063 17.875H6.188C6.531 17.875 6.875 17.574 6.875 17.188V13.063C6.875 12.719 6.531 12.375 6.188 12.375ZM11 2.063C11 0.945 11.902 0 13.063 0H17.188C18.305 0 19.25 0.945 19.25 2.063V6.188C19.25 7.348 18.305 8.25 17.188 8.25H13.063C11.902 8.25 11 7.348 11 6.188V2.063ZM12.375 2.063V6.188C12.375 6.574 12.676 6.875 13.063 6.875H17.188C17.531 6.875 17.875 6.574 17.875 6.188V2.063C17.875 1.719 17.531 1.375 17.188 1.375H13.063C12.676 1.375 12.375 1.719 12.375 2.063ZM15.125 10.313C15.469 10.313 15.813 10.656 15.813 11V14.438H19.25C19.594 14.438 19.938 14.781 19.938 15.125C19.938 15.512 19.594 15.813 19.25 15.813H15.813V19.25C15.813 19.637 15.469 19.938 15.125 19.938C14.738 19.938 14.438 19.637 14.438 19.25V15.813H11C10.613 15.813 10.313 15.512 10.313 15.125C10.313 14.781 10.613 14.438 11 14.438H14.438V11C14.438 10.656 14.738 10.313 15.125 10.313Z" fill="currentColor" />
    </svg>
  );
}

function MaisIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="6.5" height="6.5" rx="1.5" opacity="0.12" fill="currentColor" />
      <rect x="11.5" y="2" width="6.5" height="6.5" rx="1.5" opacity="0.12" fill="currentColor" />
      <rect x="2" y="11.5" width="6.5" height="6.5" rx="1.5" opacity="0.12" fill="currentColor" />
      <rect x="11.5" y="11.5" width="6.5" height="6.5" rx="1.5" opacity="0.12" fill="currentColor" />
      <rect x="2" y="2" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1" />
      <rect x="11.5" y="2" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1" />
      <rect x="2" y="11.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1" />
      <rect x="11.5" y="11.5" width="6.5" height="6.5" rx="1.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

const mainNavItems: NavItemData[] = [
  { id: 'inicio', label: 'Inicio', icon: <InicioIcon /> },
  {
    id: 'jornada', label: 'Jornada', icon: <JornadaIcon />,
    subMenu: [
      { id: 'jornada-ciclos', label: 'Ciclos' },
      { id: 'jornada-moeda', label: 'Configurar Moeda' },
    ],
  },
  { id: 'marketplace', label: 'Marketplace', icon: <MarketplaceIcon /> },
  {
    id: 'equipe', label: 'Equipe', icon: <EquipeIcon />,
    subMenu: [
      { id: 'colaboradores', label: 'Colaboradores' },
      { id: 'matrizes', label: 'Matrizes' },
      { id: 'hierarquia', label: 'Hierarquia' },
      { id: 'turnover', label: 'Turnover' },
      { id: 'recrutamento', label: 'Recrutamento', badge: 'novo' },
      { id: 'reunioes', label: 'Reuniões', badge: 'novo' },
    ],
  },
  {
    id: 'metas', label: 'Metas', icon: <OkrIcon />,
    subMenu: [
      {
        id: 'metas-group', label: 'Metas',
        children: [
          { id: 'metas-lista', label: 'Lista' },
          { id: 'metas-ciclos', label: 'Ciclos' },
          { id: 'metas-pendencias', label: 'Pendências' },
        ],
      },
      { id: 'okrs', label: 'OKRs' },
    ],
  },
  {
    id: 'feedback', label: 'Feedback', icon: <FeedbackIcon />,
    subMenu: [
      {
        id: 'resultados-fb', label: 'Resultados',
        children: [
          { id: 'fb-overview', label: 'Overview' },
          { id: 'fb-engajamento', label: 'Engajamento' },
          { id: 'fb-relatorios', label: 'Relatórios' },
        ],
      },
      {
        id: 'feedbacks-group', label: 'Feedbacks',
        children: [
          { id: 'fb-oferecidos', label: 'Oferecidos' },
          { id: 'fb-solicitados', label: 'Solicitados' },
          { id: 'fb-empresa', label: 'Da empresa' },
        ],
      },
    ],
  },
  {
    id: 'desempenho', label: 'Desempenho', icon: <DesempenhoIcon />,
    subMenu: [
      { id: 'formularios', label: 'Formulários' },
      { id: 'avaliacoes', label: 'Avaliações' },
      { id: 'avaliacao-massa', label: 'Avaliação em Massa', badge: 'novo' },
      {
        id: 'avaliacoes-expressas', label: 'Avaliações Expressas',
        children: [
          { id: 'ae-dashboard', label: 'Dashboard' },
          { id: 'ae-avaliacoes', label: 'Avaliações' },
          { id: 'ae-pendentes', label: 'Avaliações pendentes' },
          { id: 'ae-automatizadas', label: 'Avaliações automatizadas' },
          { id: 'ae-configuracoes', label: 'Configurações' },
        ],
      },
      { id: 'pdi', label: 'PDI' },
    ],
  },
  {
    id: 'treinamento', label: 'Treinamento', icon: <TreinamentoIcon />,
    subMenu: [
      {
        id: 'resultados-tr', label: 'Resultados',
        children: [
          { id: 'tr-overview', label: 'Overview' },
          { id: 'tr-relatorios', label: 'Relatórios' },
        ],
      },
      { id: 'turmas', label: 'Turmas' },
      {
        id: 'conteudos-group', label: 'Conteúdos',
        children: [
          { id: 'tr-conteudos', label: 'Conteúdos' },
          { id: 'tr-validacoes', label: 'Validações' },
        ],
      },
      { id: 'trilhas', label: 'Trilhas' },
      {
        id: 'avaliacoes-tr', label: 'Avaliações',
        children: [
          { id: 'tr-reacao', label: 'Reação' },
          { id: 'tr-eficacia', label: 'Eficácia' },
        ],
      },
      { id: 'facilitador', label: 'Facilitador', badge: 'novo' },
    ],
  },
  { id: 'sucessao', label: 'Sucessão', icon: <SucessaoIcon /> },
  { id: 'pesquisas', label: 'Pesquisas', icon: <PesquisaIcon /> },
];

const footerNavItems: NavItemData[] = [
  { id: 'smartapps', label: 'Smartapps', icon: <SmartappsIcon /> },
];

const MIN_GAP_BEFORE_FOOTER = 25;

function ChevronIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SubMenuPopover({
  item,
  anchorRect,
  closing,
  onMouseEnter,
  onMouseLeave,
  onAnimationEnd,
}: {
  item: NavItemData;
  anchorRect: DOMRect;
  closing: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onAnimationEnd: () => void;
}) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const popoverRef = useRef<HTMLDivElement>(null);
  const [topPos, setTopPos] = useState<number | null>(null);

  const anchorCenter = anchorRect.top + anchorRect.height / 2;

  useEffect(() => {
    const el = popoverRef.current;
    if (!el) return;
    const popoverHeight = el.offsetHeight;
    let top = anchorCenter - popoverHeight / 2;
    // Clamp so it doesn't overflow viewport
    const margin = 8;
    top = Math.max(margin, Math.min(top, window.innerHeight - popoverHeight - margin));
    setTopPos(top);
  }, [anchorCenter, expanded]);

  function toggleGroup(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const moduleName = `Módulo ${item.label}`;

  return (
    <div
      ref={popoverRef}
      className={`${styles.subMenuPopover} ${closing ? styles.subMenuPopoverClosing : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onAnimationEnd={() => { if (closing) onAnimationEnd(); }}
      style={{
        left: 'calc(var(--sl-sidebar-width) + 5px)',
        top: topPos ?? anchorCenter,
        visibility: topPos !== null ? 'visible' : 'hidden',
      }}
    >
      <div className={styles.subMenuHeader}>
        <span className={styles.subMenuHeaderLabel}>{moduleName}</span>
      </div>
      <div className={styles.subMenuList}>
        {item.subMenu!.map((entry) => {
          const hasChildren = entry.children && entry.children.length > 0;
          const isOpen = expanded[entry.id];

          return (
            <div key={entry.id}>
              <button
                className={`${styles.subMenuItem} ${hasChildren && isOpen ? styles.subMenuItemExpanded : ''}`}
                onClick={() => hasChildren ? toggleGroup(entry.id) : undefined}
              >
                {entry.label}
                {entry.badge && (
                  <span className={styles.subMenuBadge}>{entry.badge}</span>
                )}
                {hasChildren && (
                  <span className={`${styles.subMenuChevron} ${isOpen ? styles.subMenuChevronOpen : ''}`}>
                    <ChevronIcon />
                  </span>
                )}
              </button>
              {hasChildren && isOpen && entry.children!.map((child) => (
                <button
                  key={child.id}
                  className={`${styles.subMenuItem} ${styles.subMenuItemChild}`}
                >
                  {child.label}
                  {child.badge && (
                    <span className={styles.subMenuBadge}>{child.badge}</span>
                  )}
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NavButton({
  item,
  active,
  onClick,
  onHoverStart,
  onHoverEnd,
  buttonRef,
}: {
  item: NavItemData;
  active: boolean;
  onClick: () => void;
  onHoverStart?: () => void;
  onHoverEnd?: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  const className = [styles.navItem, active ? styles.navItemActive : '']
    .filter(Boolean)
    .join(' ');

  return (
    <button
      ref={buttonRef}
      className={className}
      onClick={onClick}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
    >
      <span className={styles.navIcon}>{item.icon}</span>
      <span className={styles.navLabel}>{item.label}</span>
    </button>
  );
}

function OverflowPopover({
  items,
  activeId,
  onSelect,
  anchorRect,
  closing,
  onMouseEnter,
  onMouseLeave,
  onAnimationEnd,
}: {
  items: NavItemData[];
  activeId: string;
  onSelect: (id: string) => void;
  anchorRect: DOMRect;
  closing: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onAnimationEnd: () => void;
}) {
  return (
    <div
      className={`${styles.overflowPopover} ${closing ? styles.overflowPopoverClosing : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onAnimationEnd={() => { if (closing) onAnimationEnd(); }}
      style={{
        left: 'calc(var(--sl-sidebar-width) + 5px)',
        bottom: window.innerHeight - anchorRect.bottom,
      }}
    >
      {items.map((item) => (
        <button
          key={item.id}
          className={`${styles.overflowItem} ${activeId === item.id ? styles.overflowItemActive : ''}`}
          onClick={() => onSelect(item.id)}
        >
          <span className={styles.overflowItemIcon}>{item.icon}</span>
          <span className={styles.overflowItemLabel}>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function SideMenu() {
  const [activeId, setActiveId] = useState('inicio');
  const [visibleCount, setVisibleCount] = useState(mainNavItems.length);
  const [showMore, setShowMore] = useState(false);
  const [closingMore, setClosingMore] = useState(false);
  const [moreRect, setMoreRect] = useState<DOMRect | null>(null);
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [hoveredNavRect, setHoveredNavRect] = useState<DOMRect | null>(null);
  const [closingSubMenu, setClosingSubMenu] = useState(false);

  const sidebarRef = useRef<HTMLElement>(null);
  const navMainRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const hideTimeoutRef = useRef<number>(0);
  const subMenuTimeoutRef = useRef<number>(0);
  const navButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const calculate = useCallback(() => {
    const sidebar = sidebarRef.current;
    const navMain = navMainRef.current;
    const footer = footerRef.current;
    if (!sidebar || !navMain || !footer) return;

    const sidebarStyle = getComputedStyle(sidebar);
    const sidebarHeight = sidebar.clientHeight;
    const paddingTop = parseFloat(sidebarStyle.paddingTop);
    const paddingBottom = parseFloat(sidebarStyle.paddingBottom);
    const sidebarGap = parseFloat(sidebarStyle.gap) || 0;
    const footerHeight = footer.offsetHeight;

    const availableHeight =
      sidebarHeight - paddingTop - paddingBottom - sidebarGap - footerHeight - MIN_GAP_BEFORE_FOOTER;

    const firstItem = navMain.querySelector('button');
    if (!firstItem) return;

    const itemHeight = firstItem.offsetHeight;
    const navStyle = getComputedStyle(navMain);
    const itemGap = parseFloat(navStyle.gap) || 0;

    // Calculate how many items fit
    let count = 0;
    let height = 0;

    for (let i = 0; i < mainNavItems.length; i++) {
      const needed = i === 0 ? itemHeight : itemHeight + itemGap;
      if (height + needed <= availableHeight) {
        height += needed;
        count++;
      } else {
        break;
      }
    }

    // If not all fit, reserve space for the "Mais" button
    if (count < mainNavItems.length) {
      const maisSpace = itemHeight + itemGap;
      while (count > 1 && height + maisSpace > availableHeight) {
        count--;
        height -= itemHeight + (count > 0 ? itemGap : 0);
      }
    }

    setVisibleCount(Math.max(1, count));
  }, []);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return;

    const observer = new ResizeObserver(calculate);
    observer.observe(sidebar);
    calculate();

    return () => observer.disconnect();
  }, [calculate]);

  const visibleItems = mainNavItems.slice(0, visibleCount);
  const overflowItems = mainNavItems.slice(visibleCount);
  const hasOverflow = overflowItems.length > 0;

  function startClosingMore() {
    setClosingMore(true);
  }

  function finishClosingMore() {
    setShowMore(false);
    setClosingMore(false);
  }

  function handleMoreEnter() {
    clearTimeout(hideTimeoutRef.current);
    setClosingMore(false);
    if (moreButtonRef.current) {
      setMoreRect(moreButtonRef.current.getBoundingClientRect());
    }
    setShowMore(true);
  }

  function handleMoreLeave() {
    hideTimeoutRef.current = window.setTimeout(startClosingMore, 150);
  }

  function handlePopoverEnter() {
    clearTimeout(hideTimeoutRef.current);
    setClosingMore(false);
  }

  function handlePopoverLeave() {
    hideTimeoutRef.current = window.setTimeout(startClosingMore, 150);
  }

  function startClosingSubMenu() {
    setClosingSubMenu(true);
  }

  function finishClosingSubMenu() {
    setHoveredNavId(null);
    setClosingSubMenu(false);
  }

  function handleNavHoverStart(item: NavItemData) {
    if (!item.subMenu) return;
    clearTimeout(subMenuTimeoutRef.current);
    setClosingSubMenu(false);
    const btn = navButtonRefs.current[item.id];
    if (btn) setHoveredNavRect(btn.getBoundingClientRect());
    setHoveredNavId(item.id);
  }

  function handleNavHoverEnd() {
    subMenuTimeoutRef.current = window.setTimeout(startClosingSubMenu, 150);
  }

  function handleSubMenuEnter() {
    clearTimeout(subMenuTimeoutRef.current);
    setClosingSubMenu(false);
  }

  function handleSubMenuLeave() {
    subMenuTimeoutRef.current = window.setTimeout(startClosingSubMenu, 150);
  }

  const hoveredItem = hoveredNavId ? mainNavItems.find((i) => i.id === hoveredNavId) : null;

  return (
    <aside className={styles.sidebar} ref={sidebarRef}>
      <nav className={styles.navMain} ref={navMainRef}>
        {visibleItems.map((item) => (
          <NavButton
            key={item.id}
            item={item}
            active={activeId === item.id}
            onClick={() => setActiveId(item.id)}
            onHoverStart={() => handleNavHoverStart(item)}
            onHoverEnd={handleNavHoverEnd}
            buttonRef={(el) => { navButtonRefs.current[item.id] = el; }}
          />
        ))}
        {hasOverflow && (
          <div className={styles.moreWrapper}>
            <button
              ref={moreButtonRef}
              className={`${styles.navItem} ${overflowItems.some((i) => i.id === activeId) ? styles.navItemActive : ''}`}
              onMouseEnter={handleMoreEnter}
              onMouseLeave={handleMoreLeave}
            >
              <span className={styles.navIcon}><MaisIcon /></span>
              <span className={styles.navLabel}>Mais</span>
            </button>
            {showMore && moreRect && (
              <OverflowPopover
                items={overflowItems}
                activeId={activeId}
                onSelect={setActiveId}
                anchorRect={moreRect}
                closing={closingMore}
                onMouseEnter={handlePopoverEnter}
                onMouseLeave={handlePopoverLeave}
                onAnimationEnd={finishClosingMore}
              />
            )}
          </div>
        )}
      </nav>
      <div className={styles.navFooter} ref={footerRef}>
        {footerNavItems.map((item) => (
          <NavButton
            key={item.id}
            item={item}
            active={activeId === item.id}
            onClick={() => setActiveId(item.id)}
          />
        ))}
      </div>
      {hoveredItem?.subMenu && hoveredNavRect && (
        <SubMenuPopover
          item={hoveredItem}
          anchorRect={hoveredNavRect}
          closing={closingSubMenu}
          onMouseEnter={handleSubMenuEnter}
          onMouseLeave={handleSubMenuLeave}
          onAnimationEnd={finishClosingSubMenu}
        />
      )}
    </aside>
  );
}

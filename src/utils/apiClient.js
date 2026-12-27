const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, signal, timeoutMs = 25000 } = {}
) {
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new DOMException('Request aborted', 'AbortError');
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  const headers = { Accept: 'application/json' };
  const fetchOptions = {
    method,
    headers,
    signal: controller.signal,
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchOptions.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, fetchOptions);

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : null;

    if (!response.ok || !payload?.ok) {
      throw new ApiError(
        payload?.error?.message || `HTTP ${response.status} requesting ${path}`,
        {
          status: response.status,
          code: payload?.error?.code || 'HTTP_ERROR',
        }
      );
    }

    return payload;
  } catch (err) {
    if (err?.name === 'AbortError') {
      if (timedOut) {
        throw new ApiError(`Request timed out after ${timeoutMs}ms (${path})`, {
          status: 408,
          code: 'TIMEOUT',
        });
      }
      throw err;
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError(err?.message || `Network failure requesting ${path}`, {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}

export async function apiGet(path, opts = {}) {
  try {
    return await apiRequest(path, { ...opts, method: 'GET' });
  } catch (err) {
    const isTransient =
      err instanceof ApiError && [0, 502, 503, 504].includes(err.status);
    if (!isTransient || opts?.signal?.aborted) {
      throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (opts?.signal?.aborted) {
      throw new DOMException('Request aborted', 'AbortError');
    }
    return apiRequest(path, { ...opts, method: 'GET' });
  }
}

export function apiPost(path, body, opts) {
  return apiRequest(path, { ...opts, method: 'POST', body });
}

export function apiPatch(path, body, opts) {
  return apiRequest(path, { ...opts, method: 'PATCH', body });
}

export function fetchBackendHealth(opts) {
  return apiGet('/api/health', opts);
}

export function fetchSchools({ registration, analytics } = {}, opts) {
  const params = new URLSearchParams();
  if (registration) params.set('registration', 'true');
  if (analytics) params.set('analytics', 'true');
  const qs = params.toString();
  return apiGet(`/api/schools${qs ? `?${qs}` : ''}`, opts);
}

export function fetchCompetencies(opts) {
  return apiGet('/api/competencies', opts);
}

export function fetchStudents({ schoolId, caseStudy, includeDetails } = {}, opts) {
  const params = new URLSearchParams();
  if (schoolId) params.set('schoolId', schoolId);
  if (typeof caseStudy === 'boolean') params.set('caseStudy', String(caseStudy));
  if (includeDetails) params.set('includeDetails', 'true');
  const qs = params.toString();
  return apiGet(`/api/students${qs ? `?${qs}` : ''}`, opts);
}

export function fetchStudentDetail(studentId, opts) {
  return apiGet(`/api/students/${encodeURIComponent(studentId)}`, opts);
}

export function fetchStudentAssessments(studentId, opts) {
  return apiGet(`/api/students/${encodeURIComponent(studentId)}/assessments`, opts);
}

export function createStudentRegistration(payload, opts) {
  return apiPost('/api/students', payload, opts);
}

export function updateRegisteredStudent(studentId, payload, opts) {
  return apiPatch(`/api/students/${encodeURIComponent(studentId)}`, payload, opts);
}

export function submitStudentAssessmentApi(studentId, payload, opts) {
  return apiPost(
    `/api/students/${encodeURIComponent(studentId)}/assessments`,
    payload,
    opts
  );
}

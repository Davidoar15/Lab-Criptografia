export function measureExecution(callback) {
    const start = performance.now();

    const result = callback();

    const end = performance.now();

    return {
        result,
        elapsed: end - start
    };
}
